import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export async function ensureDefaultFarmId(userId?: string): Promise<string | null> {
  if (userId) {
    const userFarm = await prisma.farm.findFirst({ where: { userId } });
    if (userFarm) return userFarm.id;
  }
  const firstFarm = await prisma.farm.findFirst();
  return firstFarm ? firstFarm.id : null;
}

export function mapPrismaInventoryItem(item: any, idx = 0) {
  let extra: any = {};
  if (item.notes) {
    try {
      if (item.notes.startsWith('{')) {
        extra = JSON.parse(item.notes);
      } else {
        extra = { description: item.notes };
      }
    } catch {
      extra = { description: item.notes };
    }
  }

  return {
    id: item.id || idx + 1,
    farm_id: item.farmId,
    item_name: item.name,
    name: item.name,
    category: item.category || 'other',
    quantity_on_hand: item.quantity ?? 0,
    quantity: item.quantity ?? 0,
    unit: item.unit || 'kg',
    reorder_threshold: item.reorderThreshold ?? 5,
    reorderThreshold: item.reorderThreshold ?? 5,
    unit_cost_inr: item.costPerUnitInr ?? 0,
    costPerUnitInr: item.costPerUnitInr ?? 0,
    batch_number: extra.batch_number || null,
    expiry_date: item.expiryDate ? new Date(item.expiryDate).toISOString().split('T')[0] : extra.expiry_date || null,
    storage_location: extra.storage_location || null,
    supplier_name: extra.supplier_name || null,
    notes: extra.description || (typeof extra === 'string' ? extra : item.notes || ''),
    last_restocked_at: item.updatedAt ? new Date(item.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export class InventoryController {
  /**
   * GET /api/v1/inventory
   */
  static async getItems(req: AuthRequest, res: Response) {
    try {
      const items = await prisma.inventoryItem.findMany({
        orderBy: { updatedAt: 'desc' },
      });

      const mapped = items.map((item, idx) => mapPrismaInventoryItem(item, idx));
      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to retrieve inventory items from database' });
    }
  }

  /**
   * POST /api/v1/inventory
   */
  static async createItem(req: AuthRequest, res: Response) {
    try {
      const body = req.body;
      const farmId = body.farm_id || body.farmId || await ensureDefaultFarmId(req.user?.id);

      if (!farmId) {
        return res.status(400).json({ error: 'No active farm found in database. Please create a farm first.' });
      }

      const extraMetadata = {
        batch_number: body.batch_number || null,
        storage_location: body.storage_location || null,
        supplier_name: body.supplier_name || null,
        description: body.notes || body.description || '',
      };

      const created = await prisma.inventoryItem.create({
        data: {
          farmId,
          name: body.item_name || body.name || 'Inventory Item',
          category: body.category || 'other',
          quantity: Number(body.quantity_on_hand ?? body.quantity ?? 0),
          unit: body.unit || 'kg',
          reorderThreshold: Number(body.reorder_threshold ?? body.reorderThreshold ?? 5),
          costPerUnitInr: Number(body.unit_cost_inr ?? body.costPerUnitInr ?? 0),
          expiryDate: body.expiry_date ? new Date(body.expiry_date) : null,
          notes: JSON.stringify(extraMetadata),
        },
      });

      return res.status(201).json(mapPrismaInventoryItem(created));
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create inventory item in database' });
    }
  }

  /**
   * PATCH /api/v1/inventory/:id
   */
  static async updateItem(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const body = req.body;

    try {
      const existing = await prisma.inventoryItem.findFirst({
        where: {
          OR: [
            { id },
            ...(isNaN(Number(id)) ? [] : [{ id }]),
          ],
        },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Inventory item not found in database' });
      }

      let existingExtra: any = {};
      if (existing.notes && existing.notes.startsWith('{')) {
        try { existingExtra = JSON.parse(existing.notes); } catch {}
      }

      const updatedExtra = {
        ...existingExtra,
        ...(body.batch_number ? { batch_number: body.batch_number } : {}),
        ...(body.storage_location ? { storage_location: body.storage_location } : {}),
        ...(body.supplier_name ? { supplier_name: body.supplier_name } : {}),
        ...(body.notes ? { description: body.notes } : {}),
      };

      const updateData: any = {};
      if (body.item_name || body.name) updateData.name = body.item_name || body.name;
      if (body.category) updateData.category = body.category;
      if (body.unit) updateData.unit = body.unit;
      if (body.quantity_on_hand !== undefined || body.quantity !== undefined) {
        updateData.quantity = Number(body.quantity_on_hand ?? body.quantity);
      }
      if (body.reorder_threshold !== undefined || body.reorderThreshold !== undefined) {
        updateData.reorderThreshold = Number(body.reorder_threshold ?? body.reorderThreshold);
      }
      if (body.unit_cost_inr !== undefined || body.costPerUnitInr !== undefined) {
        updateData.costPerUnitInr = Number(body.unit_cost_inr ?? body.costPerUnitInr);
      }
      if (body.expiry_date) {
        updateData.expiryDate = new Date(body.expiry_date);
      }
      updateData.notes = JSON.stringify(updatedExtra);

      const updated = await prisma.inventoryItem.update({
        where: { id: existing.id },
        data: updateData,
      });

      return res.json(mapPrismaInventoryItem(updated));
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to update inventory item in database' });
    }
  }

  /**
   * DELETE /api/v1/inventory/:id
   */
  static async deleteItem(req: AuthRequest, res: Response) {
    const { id } = req.params;

    try {
      const existing = await prisma.inventoryItem.findFirst({
        where: {
          OR: [
            { id },
            ...(isNaN(Number(id)) ? [] : [{ id }]),
          ],
        },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Inventory item not found in database' });
      }

      await prisma.inventoryItem.delete({
        where: { id: existing.id },
      });

      return res.json({ success: true, message: 'Item deleted from database' });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to delete inventory item from database' });
    }
  }
}
