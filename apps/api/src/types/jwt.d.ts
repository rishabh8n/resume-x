export interface JwtAccessPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface JwtRefreshPayload {
  userId: string;
  tokenVersion: string; // Unique ID for the refresh token
  iat?: number;
  exp?: number;
}
