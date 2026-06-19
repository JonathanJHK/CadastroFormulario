export interface iMemberPayload {
  company: string;
  username: string;
  name: string;
  phone: string;
  role?: string;
  email: string;
  status?: string;
  password: string;
  confirmPassword: string;
}

export interface iMemberResponse {
  id: string;
  name: string;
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

export interface iMemberRegisterPayload {
  company: string;
  username: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
}
