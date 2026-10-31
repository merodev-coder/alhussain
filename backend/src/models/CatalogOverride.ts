import mongoose, { Schema } from 'mongoose'

/**
 * A tiny document that records an admin's CHANGE to a built-in catalog
 * product (see data/accessory-catalog.ts). Only fields that differ from the
 * code defaults are stored, and a document exists only for products the admin
 * actually touched — so the database stays small.
 *
 *   edited  -> name / price / description / category / homeSection / photos set
 *   hidden  -> visible: false
 *   removed -> removed: true
 */
export interface CatalogOverrideDoc {
  _id?: string
  itemId: string
  name?: string
  price?: number
  description?: string
  category?: string
  homeSection?: string
  photos?: string[]
  visible?: boolean
  removed?: boolean
  dbIndex: number
}

const CatalogOverrideSchema = new Schema<CatalogOverrideDoc>(
  {
    itemId: { type: String, required: true, unique: true },
    name: { type: String, trim: true },
    price: { type: Number, min: 0 },
    description: { type: String },
    category: { type: String, trim: true },
    homeSection: { type: String },
    photos: { type: [String], default: undefined },
    visible: { type: Boolean },
    removed: { type: Boolean },
    dbIndex: { type: Number, required: true, default: 0 },
  },
  { minimize: true }
)

export function getCatalogOverrideModel(
  connection: mongoose.Connection
): mongoose.Model<CatalogOverrideDoc> {
  if (connection.models.CatalogOverride) {
    return connection.models.CatalogOverride as mongoose.Model<CatalogOverrideDoc>
  }
  return connection.model<CatalogOverrideDoc>('CatalogOverride', CatalogOverrideSchema)
}
