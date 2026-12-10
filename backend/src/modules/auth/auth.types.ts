export type Role = 'owner' | 'staff' | 'customer';

export interface AuthUser {
  id: number;
  role: Role;
}

export interface UserRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string;
  role: Role;
  is_active: number | boolean;
  must_change_password: number | boolean;
  last_login_at: Date | null;
  created_at: Date;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  mustChangePassword: boolean;
}

export const toPublicUser = (u: UserRow): PublicUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  mustChangePassword: Boolean(u.must_change_password),
});
