export type AuthProvider = 'email' | 'phone' | 'google' | 'apple' | 'guest';

export type PlanningIntent = 'new_house' | 'renovation' | 'single_room';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUri?: string | null;
  onboardingComplete: boolean;
  profileSetupComplete: boolean;
  createdAt: string;
  isGuest?: boolean;
  provider?: AuthProvider;
  planningIntent?: PlanningIntent;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  issuedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  acceptedTerms?: boolean;
}

export interface ProfileSetupPayload {
  fullName: string;
  phone?: string;
  avatarUri?: string | null;
}
