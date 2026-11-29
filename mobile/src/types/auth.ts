export type UserRole = 'NORMAL_USER' | 'ADMIN';

/** Response of POST /api/auth/login */
export type LoginResponse = {
  message: string;
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number; // seconds
};

/** Response of GET /api/users/me */
export type UserProfile = {
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  profileImageUrl: string | null;
  createdAt: string | null;
};