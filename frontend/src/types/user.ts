export type Role = 'owner' | 'staff' | 'customer';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  mustChangePassword: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
