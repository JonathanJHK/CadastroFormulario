export interface iUser {
  name: string;
  email: string;
  role: string;
  exp: number;
  iat: number;
  sub: string;
}

export interface iUserLogged {
  id: string;
  name?: string;
  username: string;
  email: string;
  company: string;
  role: string;
  phone?: string;
  lastLogin: string;
}

export interface iUserProfileUpdatePayload {
  name: string;
  email: string;
  phone: string;
}

export interface iUserProfileUpdateResponse {
  id: string;
  name?: string;
  username: string;
  email: string;
  company: string;
  role: string;
  phone?: string;
  status: string;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
}
