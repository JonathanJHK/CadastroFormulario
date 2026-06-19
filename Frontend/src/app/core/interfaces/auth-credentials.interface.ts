export interface iAuthCredentials {
  username: string;
  password: string;
}

export interface iAuthResponse {
  token: string;
  refreshToken: string;
}

export interface iRefreshTokenPayload {
  refreshToken: string;
}

export interface iRefreshTokenResponse {
  token: string;
}
