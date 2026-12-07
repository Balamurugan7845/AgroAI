import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { RoleEnum } from '@prisma/client';

export class ResourceOwnershipError extends Error {
  statusCode = 403;
  constructor(message = 'Access denied: You do not have permission to access or modify this resource.') {
    super(message);
    this.name = 'ResourceOwnershipError';
  }
}

export function isPrivilegedRole(role?: RoleEnum | string): boolean {
  if (!role) return false;
  const str = String(role).toUpperCase();
  return str === RoleEnum.SUPER_ADMIN || str === RoleEnum.ADMIN;
}

export const OwnershipVerifier = {
  /**
   * Verifies if the authenticated user owns the specified farm, or is an admin.
   */
  async verifyFarmOwnership(req: AuthRequest, farmId: string): Promise<boolean> {
    if (!req.user) {
      throw new ResourceOwnershipError('Authentication required to verify ownership.');
    }
    if (isPrivilegedRole(req.user.role)) {
      return true;
    }

    const farm = await prisma.farm.findUnique({
      where: { id: farmId },
      select: { userId: true },
    });

    if (!farm) {
      throw new ResourceOwnershipError('Farm record not found.');
    }

    if (farm.userId !== req.user.id) {
      throw new ResourceOwnershipError('You can only access and modify farms registered to your farmer account.');
    }

    return true;
  },

  /**
   * Verifies if a plot belongs to a farm owned by the user.
   */
  async verifyPlotOwnership(req: AuthRequest, plotId: string): Promise<boolean> {
    if (!req.user) {
      throw new ResourceOwnershipError('Authentication required to verify ownership.');
    }
    if (isPrivilegedRole(req.user.role)) {
      return true;
    }

    const plot = await prisma.farmPlot.findUnique({
      where: { id: plotId },
      include: { farm: { select: { userId: true } } },
    });

    if (!plot) {
      throw new ResourceOwnershipError('Plot record not found.');
    }

    if (plot.farm.userId !== req.user.id) {
      throw new ResourceOwnershipError('You can only access plots within your registered farms.');
    }

    return true;
  },

  /**
   * Verifies if a document belongs to the user.
   */
  async verifyDocumentOwnership(req: AuthRequest, documentId: string): Promise<boolean> {
    if (!req.user) {
      throw new ResourceOwnershipError('Authentication required to verify ownership.');
    }
    if (isPrivilegedRole(req.user.role)) {
      return true;
    }

    const doc = await prisma.farmerDocument.findUnique({
      where: { id: documentId },
      select: { userId: true },
    });

    if (!doc) {
      throw new ResourceOwnershipError('Document not found in vault.');
    }

    if (doc.userId !== req.user.id) {
      throw new ResourceOwnershipError('Access denied: You can only view your own agricultural documents.');
    }

    return true;
  },

  /**
   * Verifies if an activity belongs to a farm owned by the user.
   */
  async verifyActivityOwnership(req: AuthRequest, activityId: string): Promise<boolean> {
    if (!req.user) {
      throw new ResourceOwnershipError('Authentication required to verify ownership.');
    }
    if (isPrivilegedRole(req.user.role)) {
      return true;
    }

    const activity = await prisma.farmActivity.findUnique({
      where: { id: activityId },
      include: { farm: { select: { userId: true } } },
    });

    if (!activity) {
      throw new ResourceOwnershipError('Farm activity record not found.');
    }

    if (activity.farm.userId !== req.user.id) {
      throw new ResourceOwnershipError('You can only modify activities recorded on your own farm.');
    }

    return true;
  },
};

