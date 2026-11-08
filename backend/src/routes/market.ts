import { Router } from 'express';
import { MarketController } from '../controllers/market.controller';

export const marketRouter = Router();

// Mandi Market Intelligence Endpoints
marketRouter.get('/prices', MarketController.getPrices);
marketRouter.get('/commodities', MarketController.getCommodities);
marketRouter.get('/trends', MarketController.getTrends);
marketRouter.get('/compare-mandis', MarketController.compareMandis);
marketRouter.get('/sources', MarketController.getSources);
marketRouter.post('/sync', MarketController.triggerSync);
marketRouter.get('/advisory', MarketController.getAdvisory);
