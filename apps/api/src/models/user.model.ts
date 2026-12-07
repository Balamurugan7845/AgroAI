import { RoleEnum, User as PrismaUser } from '@prisma/client';

export type UserRoleType = RoleEnum;

export interface UserDTO {
  id: string;
  email: string;
  fullName: string;
  full_name?: string;
  phoneNumber?: string | null;
  phone_number?: string | null;
  role: RoleEnum | string;
  avatarUrl?: string | null;
  preferredLanguage: string;
  preferred_language?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface LoginRequestDTO {
  email: string;
  password?: string;
}

export interface RegisterRequestDTO {
  email: string;
  password?: string;
  fullName?: string;
  full_name?: string;
  phoneNumber?: string;
  phone_number?: string;
  role?: RoleEnum | string;
  preferredLanguage?: string;
  preferred_language?: string;
}

export interface AuthResponseDTO {
  access_token: string;
  user: UserDTO;
  token_type?: string;
  expires_in?: number;
}
