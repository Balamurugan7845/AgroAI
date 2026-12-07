import { Router, Request, Response } from 'express';
import { prisma } from '../config/db';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken } from '../middleware/auth';

export const cropsRouter = Router();

/**
 * POST /api/v1/crops
 * Create new crop species in database
 */
cropsRouter.post('/', authenticateToken, AdminController.createCrop as any);

/**
 * GET /api/v1/crops
 * Retrieve verified crop catalog from PostgreSQL database
 */
cropsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const crops = await prisma.crop.findMany({
      include: {
        varieties: true,
      },
      orderBy: { nameEn: 'asc' },
    });
    res.json(crops);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to retrieve crops from database' });
  }
});

/**
 * GET /api/v1/crops/:id
 */
cropsRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const crop = await prisma.crop.findFirst({
      where: {
        OR: [
          { id: req.params.id },
          { nameEn: { equals: req.params.id, mode: 'insensitive' } },
        ],
      },
      include: {
        varieties: true,
      },
    });

    if (!crop) {
      return res.status(404).json({ error: 'Crop species not found in database' });
    }

    res.json(crop);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to retrieve crop from database' });
  }
});

