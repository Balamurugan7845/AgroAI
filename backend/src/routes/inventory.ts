import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticateToken } from '../middleware/auth';

export const inventoryRouter = Router();

inventoryRouter.use(authenticateToken);

// Farm Inventory & Stock Endpoints
inventoryRouter.get('/', InventoryController.getItems);
inventoryRouter.post('/', InventoryController.createItem);
inventoryRouter.patch('/:id', InventoryController.updateItem);
inventoryRouter.delete('/:id', InventoryController.deleteItem);
