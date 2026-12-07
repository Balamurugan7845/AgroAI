import { Router } from 'express';
import { MarketController } from '../controllers/market.controller';
import { authenticateToken, requireRoles } from '../middleware/auth';
import { RoleEnum } from '@prisma/client';

export const marketRouter = Router();

// Mandi Market Intelligence Endpoints
marketRouter.get('/prices', MarketController.getPrices);
marketRouter.get('/commodities', MarketController.getCommodities);
marketRouter.get('/trends', MarketController.getTrends);
marketRouter.get('/compare-mandis', MarketController.compareMandis);
marketRouter.get('/sources', MarketController.getSources);
marketRouter.post('/sync', authenticateToken, requireRoles([RoleEnum.ADMIN, RoleEnum.SUPER_ADMIN]), MarketController.triggerSync);
marketRouter.get('/advisory', MarketController.getAdvisory);
