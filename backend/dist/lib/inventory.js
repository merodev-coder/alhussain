import { getProductModel } from '../models/Product.js';
import { getAddonModel } from '../models/Addon.js';
import { DatabaseRouter } from './db-router.js';
import { suggestStockStatus } from './stock.js';
import { logError, logInfo, logWarn } from './logger.js';
import { findAddonById, findProductById } from './catalog.js';
async function decrementById(kind, id, amount) {
    if (amount <= 0)
        return;
    if (kind === 'laptop') {
        const item = await findProductById(id);
        if (!item) {
            logWarn('Inventory', `Product ${id} not found while decrementing`);
            return;
        }
        const nextQty = Math.max(0, (item.quantity ?? 0) - amount);
        await DatabaseRouter.updateOnDatabase(item.dbIndex, async (connection) => getProductModel(connection).findByIdAndUpdate(id, {
            quantity: nextQty,
            stockStatus: suggestStockStatus(nextQty),
        }), 'product');
        logInfo('Inventory', `Product ${id} quantity ${item.quantity} → ${nextQty}`);
        return;
    }
    if (kind === 'addon') {
        const item = await findAddonById(id);
        if (!item) {
            logWarn('Inventory', `Addon ${id} not found while decrementing`);
            return;
        }
        const nextQty = Math.max(0, (item.quantity ?? 0) - amount);
        await DatabaseRouter.updateOnDatabase(item.dbIndex, async (connection) => getAddonModel(connection).findByIdAndUpdate(id, {
            quantity: nextQty,
            stockStatus: suggestStockStatus(nextQty),
        }), 'addon');
        logInfo('Inventory', `Addon ${id} quantity ${item.quantity} → ${nextQty}`);
        return;
    }
}
export async function decrementStockForOrder(order) {
    for (const line of order.items) {
        try {
            // Accessories (batteries, chargers, bags...) don't track stock.
            if (line.itemType !== 'accessory') {
                await decrementById('laptop', line.productId, line.qty);
            }
            for (const addon of line.selectedAddons || []) {
                await decrementById('addon', addon.addonId, addon.qty * line.qty);
            }
        }
        catch (error) {
            logError('Inventory', `Failed decrementing line ${line.productId} on order ${order.orderNumber}: ${error}`);
        }
    }
}
