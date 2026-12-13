import { Router } from 'express';
import { z } from 'zod';
import { getAddonModel } from '../models/Addon.js';
import { getInventoryLogModel } from '../models/InventoryLog.js';
import { inventoryAdjustSchema } from '../lib/validators.js';
import { requireAdmin } from '../middleware/auth.js';
import { logError } from '../lib/logger.js';
import { DatabaseRouter } from '../lib/db-router.js';
import { withIds } from '../lib/json.js';
import { suggestStockStatus } from '../lib/stock.js';
import { findAddonById } from '../lib/catalog.js';
const router = Router();
router.get('/api/inventory', requireAdmin, async (req, res) => {
    try {
        const { category, lowStock } = req.query;
        const addons = await DatabaseRouter.readAcrossAllDatabases(async (connection) => getAddonModel(connection).find().lean(), 'addons');
        let rows = [
            ...withIds(addons).map(a => ({
                id: a.id,
                name: a.name,
                category: 'addon',
                subcategory: a.category,
                stockStatus: a.stockStatus,
                quantity: a.quantity ?? 0,
                dbIndex: a.dbIndex ?? 0,
            })),
        ];
        if (category && typeof category === 'string' && category !== 'all') {
            rows = rows.filter(r => r.category === category);
        }
        if (lowStock === '1' || lowStock === 'true') {
            rows = rows.filter(r => r.quantity <= 3);
        }
        res.json(rows);
    }
    catch (error) {
        logError('Get inventory', error);
        res.status(500).json({ error: 'حدث خطأ في الخادم' });
    }
});
router.get('/api/inventory/logs', requireAdmin, async (_req, res) => {
    try {
        const logs = await DatabaseRouter.readAcrossAllDatabases(async (connection) => getInventoryLogModel(connection).find().sort({ date: -1 }).limit(200).lean(), 'inventoryLogs');
        res.json(withIds(logs).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    }
    catch (error) {
        logError('Get inventory logs', error);
        res.status(500).json({ error: 'حدث خطأ في الخادم' });
    }
});
router.get('/api/inventory/export.csv', requireAdmin, async (_req, res) => {
    try {
        const addons = await DatabaseRouter.readAcrossAllDatabases(async (connection) => getAddonModel(connection).find().lean(), 'addons');
        const lines = ['name,category,quantity,stockStatus'];
        for (const a of withIds(addons)) {
            lines.push(`"${a.name.replace(/"/g, '""')}",addon,${a.quantity ?? 0},${a.stockStatus}`);
        }
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="inventory.csv"');
        res.send('\uFEFF' + lines.join('\n'));
    }
    catch (error) {
        logError('Export inventory', error);
        res.status(500).json({ error: 'حدث خطأ في الخادم' });
    }
});
router.patch('/api/inventory', requireAdmin, async (req, res) => {
    try {
        const data = inventoryAdjustSchema.parse(req.body);
        const adminUser = req.adminSession?.sub;
        if (!adminUser) {
            logError('Adjust inventory', 'Admin session missing user identifier');
            res.status(401).json({ error: 'جلسة المسؤول غير صالحة' });
            return;
        }
        if (data.itemType !== 'addon') {
            res.status(400).json({ error: 'تم إيقاف تتبع مخزون اللابتوبات' });
            return;
        }
        const lookup = await findAddonById(data.itemId);
        if (!lookup) {
            res.status(404).json({ error: 'العنصر غير موجود' });
            return;
        }
        const oldQty = lookup.quantity ?? 0;
        const stockStatus = data.stockStatus ?? suggestStockStatus(data.quantity);
        await DatabaseRouter.updateOnDatabase(lookup.dbIndex, async (connection) => getAddonModel(connection).findByIdAndUpdate(data.itemId, {
            quantity: data.quantity,
            stockStatus,
        }), 'addon');
        await DatabaseRouter.createWithFailover(async (connection, dbIndex) => {
            const log = new (getInventoryLogModel(connection))({
                itemType: data.itemType,
                itemId: data.itemId,
                itemName: lookup.name,
                adminUser,
                oldQty,
                newQty: data.quantity,
                reason: data.reason,
                date: new Date(),
                dbIndex,
            });
            await log.save();
            return log;
        }, 'inventoryLog');
        res.json({ success: true, quantity: data.quantity, stockStatus });
    }
    catch (error) {
        logError('Adjust inventory', error);
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'بيانات غير صحيحة', details: error.issues });
            return;
        }
        res.status(500).json({ error: 'حدث خطأ في الخادم' });
    }
});
export default router;
