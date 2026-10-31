import { Router } from 'express';
import { z } from 'zod';
import { getAccessoryModel } from '../models/Accessory.js';
import { accessoryInputSchema, accessoryPatchSchema } from '../lib/validators.js';
import { requireAdmin } from '../middleware/auth.js';
import { logError, logInfo } from '../lib/logger.js';
import { DatabaseRouter } from '../lib/db-router.js';
import { findAccessoryView, invalidateAccessoryCache, isCatalogId, listAccessories, resetOverride, saveOverride, } from '../lib/accessory-catalog.js';
import { CATALOG_BY_ID } from '../data/accessory-catalog.js';
const router = Router();
const SERVER_ERROR = { error: 'حدث خطأ في الخادم' };
// Public: only visible, non-removed products. Built-in products come from code.
router.get('/api/accessories', async (req, res) => {
    try {
        const { search, homeSection, page = '1', limit = '24' } = req.query;
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 24));
        const items = await listAccessories({
            homeSection: typeof homeSection === 'string' ? homeSection : undefined,
            search: typeof search === 'string' ? search : undefined,
        });
        const total = items.length;
        const pages = Math.max(1, Math.ceil(total / limitNum));
        res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
        res.json({
            items: items.slice((pageNum - 1) * limitNum, pageNum * limitNum),
            total,
            page: pageNum,
            pages,
        });
    }
    catch (error) {
        logError('Get accessories', error);
        res.status(500).json(SERVER_ERROR);
    }
});
// Admin: everything, including hidden and removed built-in products.
router.get('/api/admin/accessories', requireAdmin, async (_req, res) => {
    try {
        const items = await listAccessories({ includeAll: true });
        res.json({ items, total: items.length });
    }
    catch (error) {
        logError('Get admin accessories', error);
        res.status(500).json(SERVER_ERROR);
    }
});
router.get('/api/accessories/:id', async (req, res) => {
    try {
        const item = await findAccessoryView(req.params.id);
        if (!item) {
            res.status(404).json({ error: 'الإكسسوار غير موجود' });
            return;
        }
        res.json(item);
    }
    catch (error) {
        logError('Get accessory', error);
        res.status(500).json(SERVER_ERROR);
    }
});
// Create a NEW product (stored in the database). Built-in products are added in code.
router.post('/api/accessories', requireAdmin, async (req, res) => {
    try {
        const data = accessoryInputSchema.parse(req.body);
        const { result } = await DatabaseRouter.createWithFailover(async (connection, dbIndex) => {
            const accessory = new (getAccessoryModel(connection))({ ...data, dbIndex });
            await accessory.save();
            return accessory;
        }, 'accessory');
        invalidateAccessoryCache();
        logInfo('Create accessory', result.name);
        res.status(201).json(result.toJSON());
    }
    catch (error) {
        logError('Create accessory', error);
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'بيانات غير صحيحة', details: error.issues });
            return;
        }
        res.status(500).json(SERVER_ERROR);
    }
});
// Edit / hide / show. For built-in products this saves a small override.
router.patch('/api/accessories/:id', requireAdmin, async (req, res) => {
    try {
        const data = accessoryPatchSchema.parse(req.body);
        if (isCatalogId(req.params.id)) {
            if (!CATALOG_BY_ID.has(req.params.id)) {
                res.status(404).json({ error: 'الإكسسوار غير موجود' });
                return;
            }
            const saved = await saveOverride(req.params.id, {
                name: data.name,
                price: data.price,
                description: data.description,
                category: data.category,
                homeSection: data.homeSection ?? undefined,
                photos: data.photos,
                visible: data.visible,
            });
            res.json(saved);
            return;
        }
        const found = await DatabaseRouter.findByIdAcrossDatabases(req.params.id, async (connection, id) => getAccessoryModel(connection).findById(id), 'accessory');
        if (!found) {
            res.status(404).json({ error: 'الإكسسوار غير موجود' });
            return;
        }
        const accessory = await DatabaseRouter.updateOnDatabase(found.dbIndex, async (connection) => getAccessoryModel(connection).findByIdAndUpdate(req.params.id, data, { new: true }), 'accessory');
        invalidateAccessoryCache();
        res.json(accessory?.toJSON());
    }
    catch (error) {
        logError('Update accessory', error);
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'بيانات غير صحيحة', details: error.issues });
            return;
        }
        res.status(500).json(SERVER_ERROR);
    }
});
// Remove. Built-in products are marked removed (restorable); custom ones are deleted.
router.delete('/api/accessories/:id', requireAdmin, async (req, res) => {
    try {
        if (isCatalogId(req.params.id)) {
            if (!CATALOG_BY_ID.has(req.params.id)) {
                res.status(404).json({ error: 'الإكسسوار غير موجود' });
                return;
            }
            await saveOverride(req.params.id, { removed: true });
            res.json({ success: true, removed: true });
            return;
        }
        const found = await DatabaseRouter.findByIdAcrossDatabases(req.params.id, async (connection, id) => getAccessoryModel(connection).findById(id), 'accessory');
        if (!found) {
            res.status(404).json({ error: 'الإكسسوار غير موجود' });
            return;
        }
        await DatabaseRouter.deleteFromDatabase(found.dbIndex, async (connection) => getAccessoryModel(connection).findByIdAndDelete(req.params.id), 'accessory');
        invalidateAccessoryCache();
        res.json({ success: true });
    }
    catch (error) {
        logError('Delete accessory', error);
        res.status(500).json(SERVER_ERROR);
    }
});
// Restore a built-in product to its original code values (undo edits + un-remove).
router.post('/api/accessories/:id/restore', requireAdmin, async (req, res) => {
    try {
        if (!isCatalogId(req.params.id)) {
            res.status(400).json({ error: 'هذا المنتج ليس من القائمة الأساسية' });
            return;
        }
        const restored = await resetOverride(req.params.id);
        if (!restored) {
            res.status(404).json({ error: 'الإكسسوار غير موجود' });
            return;
        }
        res.json(restored);
    }
    catch (error) {
        logError('Restore accessory', error);
        res.status(500).json(SERVER_ERROR);
    }
});
export default router;
