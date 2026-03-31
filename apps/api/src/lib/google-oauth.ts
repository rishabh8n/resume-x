import { env } from '@/config/env';
import { AppError } from '@/lib/app-error';

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
  id_token?: string;
  refresh_token?: string;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  email_verified: boolean;
  given_name: string;
  family_name: string;
  picture: string | null;
  name: string;
}

export interface NormalisedGoogleProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

// Constants

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

function getCallbackUrl(): string {
  return `${env.API_BASE_URL}/api/v1/auth/google/callback`;
}

// auth url

export function buildGoogleAuthUrl(state: string): string {
  if (!env.GOOGLE_CLIENT_ID) {
    throw AppError.internal('Google OAuth is not configured');
  }

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: getCallbackUrl(),
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    // prompt: 'consent',
    include_granted_scopes: 'true',
    state,
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

// token exchange
export async function exchangeCodeForTokens(code: string): Promise<GoogleTokenResponse> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw AppError.internal('Google OAuth is not configured');
  }

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: getCallbackUrl(),
      grant_type: 'authorization_code',
    }),
  });

  if (!response.ok) {
    throw AppError.internal('Failed to exchange code for tokens');
  }

  return response.json() as Promise<GoogleTokenResponse>;
}

// user info
export async function fetchGoogleUserInfo(accessToken: string): Promise<NormalisedGoogleProfile> {
  const response = await fetch(GOOGLE_USERINFO_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    throw AppError.internal('Failed to fetch Google user info');
  }
  const userInfo = (await response.json()) as GoogleUserInfo;
  return {
    id: userInfo.sub,
    email: userInfo.email.toLowerCase(),
    firstName: userInfo.given_name ?? userInfo.name.split(' ')[0] ?? '',
    lastName: userInfo.family_name ?? userInfo.name.split(' ')[1] ?? '',
    avatarUrl: userInfo.picture ?? null,
  };
}
