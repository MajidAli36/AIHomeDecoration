import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** CORS for Expo web / local tools. Native apps do not need CORS. */
export function middleware(req: NextRequest) {
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders(),
    });
  }

  const res = NextResponse.next();
  const headers = corsHeaders();
  headers.forEach((value, key) => res.headers.set(key, value));
  return res;
}

function corsHeaders() {
  return new Headers({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Refresh-Token',
  });
}

export const config = {
  matcher: '/api/:path*',
};
