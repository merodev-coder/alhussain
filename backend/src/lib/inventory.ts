/**
 * Add-on inventory decrement after shipping confirmation.
 *
 * Sequential updates (NOT a multi-document MongoDB transaction):
 * catalog items (and even a single order's lines) can live on different Atlas
 * clusters after failover. MongoDB sessions cannot span two clusters.
 * Each decrement is logged; a failure on one line does not roll back earlier lines.
 * Orders store `stockDecremented` to prevent subtracting twice on a repeated shipping update.
 */
import type { OrderDoc } from '../models/Order.js'
import { getAddonModel } from '../models/Addon.js'
import { DatabaseRouter } from './db-router.js'
import { suggestStockStatus } from './stock.js'
import { logError, logInfo, logWarn } from './logger.js'
import { findAddonById } from './catalog.js'

async function decrementAddon(id: string, amount: number): Promise<void> {
  if (amount <= 0) return

  const item = await findAddonById(id)
  if (!item) {
    logWarn('Inventory', `Addon ${id} not found while decrementing`)
    return
  }
  const nextQty = Math.max(0, (item.quantity ?? 0) - amount)
  await DatabaseRouter.updateOnDatabase(
    item.dbIndex,
    async connection =>
      getAddonModel(connection).findByIdAndUpdate(id, {
        quantity: nextQty,
        stockStatus: suggestStockStatus(nextQty),
      }),
    'addon'
  )
  logInfo('Inventory', `Addon ${id} quantity ${item.quantity} → ${nextQty}`)
}

export async function decrementStockForOrder(order: OrderDoc): Promise<void> {
  for (const line of order.items) {
    try {
      for (const addon of line.selectedAddons || []) {
        await decrementAddon(addon.addonId, addon.qty * line.qty)
      }
    } catch (error) {
      logError(
        'Inventory',
        `Failed decrementing line ${line.productId} on order ${order.orderNumber}: ${error}`
      )
    }
  }
}
