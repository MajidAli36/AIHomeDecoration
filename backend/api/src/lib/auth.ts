import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';

import { prisma } from './prisma';

const accessSecret = () => new TextEncoder().encode(process.env.JWT_ACCESS_SECRET ?? 'dev-access');
const refreshSecret = () => new TextEncoder().encode(process.env.JWT_REFRESH_SECRET ?? 'dev-refresh');

/** Lean user projection for authenticated requests (never includes passwordHash). */
export const authedUserSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  avatarUri: true,
  onboardingComplete: true,
  profileSetupComplete: true,
  creditBalance: true,
  planId: true,
  countryCode: true,
  createdAt: true,
} as const;

export type AuthedUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUri: string | null;
  onboardingComplete: boolean;
  profileSetupComplete: boolean;
  creditBalance: number;
  planId: string;
  countryCode: string;
  createdAt: Date;
};

export type AuthUserDto = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUri?: string | null;
  onboardingComplete: boolean;
  profileSetupComplete: boolean;
  createdAt: string;
};

export function toAuthUser(user: {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUri: string | null;
  onboardingComplete: boolean;
  profileSetupComplete: boolean;
  createdAt: Date;
}): AuthUserDto {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone ?? undefined,
    avatarUri: user.avatarUri,
    onboardingComplete: user.onboardingComplete,
    profileSetupComplete: user.profileSetupComplete,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signAccessToken(userId: string) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_ACCESS_TTL ?? '15m')
    .sign(accessSecret());
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function issueSession(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: authedUserSelect,
  });
  const accessToken = await signAccessToken(user.id);
  const refreshToken = randomBytes(48).toString('hex');
  const days = 30;
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    },
  });

  return {
    user: toAuthUser(user),
    accessToken,
    refreshToken,
    issuedAt: new Date().toISOString(),
  };
}

export async function rotateRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true },
  });
  if (!stored || stored.expiresAt < new Date()) {
    return null;
  }
  await prisma.refreshToken.delete({ where: { id: stored.id } });
  return issueSession(stored.userId);
}

export async function revokeRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.deleteMany({ where: { tokenHash } });
}

export async function requireUser(req: Request): Promise<AuthedUser | null> {
  const header = req.headers.get('authorization') ?? req.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7);
  try {
    const { payload } = await jwtVerify(token, accessSecret());
    const userId = payload.sub;
    if (!userId) return null;
    return prisma.user.findUnique({
      where: { id: userId },
      select: authedUserSelect,
    });
  } catch {
    return null;
  }
}
