import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export class AlertsController {
  /**
   * GET /api/v1/alerts
   */
  static async getAlerts(req: AuthRequest, res: Response) {
    try {
      const where: any = {};
      if (req.user?.id) {
        where.userId = req.user.id;
      }

      const notifications = await prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 20,
      });

      const mapped = notifications.map((n) => ({
        id: n.id,
        title: n.title,
        severity: n.priority === 'HIGH' ? 'warning' : n.priority === 'URGENT' ? 'critical' : 'info',
        category: n.type || 'advisory',
        description: n.message,
        issued_at: n.createdAt.toISOString(),
        action_required: n.linkUrl ? `Review updates at ${n.linkUrl}` : 'Review recommendations in farm dashboard.',
        is_acknowledged: n.isRead,
      }));

      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch alerts from database' });
    }
  }

  /**
   * PATCH /api/v1/alerts/:id/acknowledge
   */
  static async acknowledgeAlert(req: AuthRequest, res: Response) {
    const { id } = req.params;
    try {
      const notification = await prisma.notification.findUnique({ where: { id } });
      if (notification) {
        await prisma.notification.update({
          where: { id },
          data: { isRead: true },
        });
        return res.json({ success: true, message: 'Notification marked as read in database' });
      }
      res.status(404).json({ error: 'Notification not found in database' });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to acknowledge notification' });
    }
  }
}
