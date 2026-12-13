import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { getShippingRateModel } from '../models/ShippingRate.js'
import { shippingRatePatchSchema } from '../lib/validators.js'
import { requireAdmin } from '../middleware/auth.js'
import { logError } from '../lib/logger.js'
import { DatabaseRouter } from '../lib/db-router.js'
import { withIds } from '../lib/json.js'

const router = Router()

router.get('/api/shipping-rates', async (_req: Request, res: Response): Promise<void> => {
  try {
    const all = await DatabaseRouter.readAcrossAllDatabases(
      async connection => getShippingRateModel(connection).find().sort({ governorate: 1 }).lean(),
      'shippingRates'
    )
    const byGov = new Map<string, (typeof all)[number]>()
    for (const row of all) {
      if (!byGov.has(row.governorate)) byGov.set(row.governorate, row)
    }
    res.json(withIds([...byGov.values()]))
  } catch (error) {
    logError('Get shipping rates', error)
    res.status(500).json({ error: 'حدث خطأ في الخادم' })
  }
})

router.patch(
  '/api/shipping-rates/:governorate',
  requireAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const data = shippingRatePatchSchema.parse(req.body)
      const { governorate } = req.params

      const all = await DatabaseRouter.readAcrossAllDatabases(
        async connection => {
          const model = getShippingRateModel(connection)
          const rate = await model.findOne({ governorate }).select('_id').lean()
          return rate ? [{ model, id: rate._id }] : []
        },
        'shippingRate'
      )
      const existing = all[0]
      if (!existing) {
        res.status(404).json({ error: 'المحافظة غير موجودة' })
        return
      }

      const updated = await existing.model.findByIdAndUpdate(existing.id, data, { new: true })
      if (!updated) {
        res.status(404).json({ error: 'المحافظة غير موجودة' })
        return
      }
      res.json(updated.toJSON())
    } catch (error) {
      logError('Update shipping rate', error)
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'بيانات غير صحيحة', details: error.issues })
        return
      }
      res.status(500).json({ error: 'حدث خطأ في الخادم' })
    }
  }
)

export default router
