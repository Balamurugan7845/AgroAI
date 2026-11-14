import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { prisma } from '../config/db';
import { supabase, isSupabaseConfigured } from '../config/supabase';
import { RoleEnum } from '@prisma/client';
import { logger } from '../utils/logger';
import { SecurityService } from '../services/security.service';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: RoleEnum;
  fullName: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Validates Supabase or Internal JWT with strict claims verification.
 */
async function resolveUserFromToken(token: string): Promise<AuthenticatedUser | null> {
  // 1. Try Supabase Auth JWT verification if Supabase is configured
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (user && !error) {
        let dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              { supabaseAuthId: user.id },
              { email: user.email || '' },
            ],
          },
        });

        const primaryRole = dbUser?.role || RoleEnum.FARMER;
        return {
          id: dbUser?.id || user.id,
          email: user.email || 'farmer@agroai.org',
          role: primaryRole,
          fullName: (user.user_metadata?.full_name as string) || dbUser?.fullName || 'AgroAI Farmer',
        };
      }
    } catch (e: any) {
      logger.debug('[Auth] Supabase token resolution failed, checking internal JWT', { error: e.message });
    }
  }

  // 2. Internal JWT Token Verification with strict signature & expiration check
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as any;
    if (decoded && decoded.id && decoded.email) {
      return {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role || RoleEnum.FARMER,
        fullName: decoded.fullName || decoded.full_name || 'AgroAI User',
      };
    }
  } catch (err: any) {
    // Only in development/testing, permit demo tokens for automated and manual verification
    if (!config.isProduction && token.startsWith('demo_token_')) {
      const email = token.replace('demo_token_', '').toLowerCase();
      try {
        const dbUser = await prisma.user.findFirst({ where: { email } });
        if (dbUser) {
          return {
            id: dbUser.id,
            email: dbUser.email,
            role: dbUser.role,
            fullName: dbUser.fullName,
          };
        }
      } catch {}

      const role = email.includes('superadmin')
        ? RoleEnum.SUPER_ADMIN
        : email.includes('admin')
        ? RoleEnum.ADMIN
        : email.includes('content')
        ? RoleEnum.CONTENT_MANAGER
        : email.includes('expert')
        ? RoleEnum.EXPERT
        : RoleEnum.FARMER;

      return {
        id: 'usr-demo-01',
        email: email || 'farmer@agroai.org',
        role,
        fullName: role === RoleEnum.FARMER ? 'Balamurugan Ramanathan' : 'AgroAI Administrator',
      };
    }
  }

  return null;
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Authentication token is required to access this resource.',
    });
    return;
  }

  // Check if session has been revoked
  const isRevoked = await SecurityService.isTokenRevoked(token);
  if (isRevoked) {
    res.status(401).json({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'This session has been signed out or revoked. Please log in again.',
    });
    return;
  }

  const authenticatedUser = await resolveUserFromToken(token);
  if (!authenticatedUser) {
    res.status(401).json({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid, malformed, or expired authentication credentials.',
    });
    return;
  }

  req.user = authenticatedUser;
  next();
};

export const optionalAuthenticateToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  const authenticatedUser = await resolveUserFromToken(token);
  if (authenticatedUser) {
    req.user = authenticatedUser;
  }
  next();
};

/**
 * Strict Role-Based Access Control (RBAC) Guard
 */
export const requireRoles = (roles: (RoleEnum | string)[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Authentication required for privileged operations.',
      });
      return;
    }

    const userRoleStr = String(req.user.role || '').toUpperCase();
    const allowedRolesStr = roles.map((r) => String(r).toUpperCase());

    // Super Admin has universal access
    if (userRoleStr === RoleEnum.SUPER_ADMIN || allowedRolesStr.includes(userRoleStr)) {
      return next();
    }

    // Role aliases (e.g., EXPERT and AGRICULTURAL_EXPERT)
    if (
      (userRoleStr === 'EXPERT' && allowedRolesStr.includes('AGRICULTURAL_EXPERT')) ||
      (userRoleStr === 'AGRICULTURAL_EXPERT' && allowedRolesStr.includes('EXPERT'))
    ) {
      return next();
    }

    res.status(403).json({
      statusCode: 403,
      error: 'Forbidden',
      message: `Access denied. Requires one of the following roles: [${roles.join(', ')}]. Current role: '${req.user.role}'.`,
    });
  };
};
