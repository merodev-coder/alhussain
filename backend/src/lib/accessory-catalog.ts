/**
 * Merges the code-based catalog (data/accessory-catalog.ts) with:
 *   1. admin overrides (edit / hide / remove) stored in `catalogoverrides`
 *   2. custom accessories an admin created from the dashboard (`accessories`)
 *
 * Built-in products never touch the database unless the admin changes one.
 */
import { ACCESSORY_CATALOG, CATALOG_BY_ID, type CatalogItem } from '../data/accessory-catalog.js'
import { getAccessoryModel } from '../models/Accessory.js'
import { getCatalogOverrideModel, type CatalogOverrideDoc } from '../models/CatalogOverride.js'
import { DatabaseRouter } from './db-router.js'
import { getAllConnections } from './db.js'
import { normalizeSearchText } from './search.js'
import { withId } from './json.js'

export const CATALOG_ID_PREFIX = 'cat-'

export function isCatalogId(id: string): boolean {
  return id.startsWith(CATALOG_ID_PREFIX)
}

export type AccessoryView = {
  id: string
  name: string
  price: number
  description: string
  category: string
  homeSection: string | null
  photos: string[]
  visible: boolean
  /** 'catalog' = built into the code, 'custom' = created in the dashboard (database) */
  source: 'catalog' | 'custom'
  /** true when an admin changed a built-in product (price, name, hidden...) */
  edited?: boolean
  removed?: boolean
  dbIndex?: number
}

// --- small in-memory cache so public pages don't hit the DB on every request ---
const CACHE_TTL_MS = 30_000
let cache: { at: number; overrides: Map<string, CatalogOverrideDoc>; customs: AccessoryView[] } | null = null

export function invalidateAccessoryCache(): void {
  cache = null
}

async function loadState() {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache

  const [overrideDocs, customDocs] = await Promise.all([
    DatabaseRouter.readAcrossAllDatabases(
      async connection => getCatalogOverrideModel(connection).find().lean(),
      'catalogOverrides'
    ),
    DatabaseRouter.readAcrossAllDatabases(
      async connection => getAccessoryModel(connection).find().sort({ createdAt: -1 }).lean(),
      'accessories'
    ),
  ])

  const overrides = new Map<string, CatalogOverrideDoc>()
  for (const o of overrideDocs) overrides.set(o.itemId, o)

  const customs: AccessoryView[] = customDocs.map(doc => {
    const d = withId(doc as any) as any
    return {
      id: d.id,
      name: d.name,
      price: d.price,
      description: d.description ?? '',
      category: d.category ?? 'other',
      homeSection: d.homeSection ?? null,
      photos: d.photos ?? [],
      visible: d.visible !== false,
      source: 'custom' as const,
      dbIndex: d.dbIndex,
    }
  })

  cache = { at: Date.now(), overrides, customs }
  return cache
}

export function applyOverride(item: CatalogItem, ov?: CatalogOverrideDoc): AccessoryView {
  const edited = !!ov
  return {
    id: item.id,
    name: ov?.name ?? item.name,
    price: ov?.price ?? item.price,
    description: ov?.description ?? '',
    category: ov?.category ?? item.category,
    homeSection: ov?.homeSection ?? item.homeSection,
    photos: ov?.photos ?? [],
    visible: ov?.visible !== false,
    source: 'catalog',
    edited,
    removed: ov?.removed === true,
    dbIndex: ov?.dbIndex,
  }
}

export type ListOptions = {
  homeSection?: string
  search?: string
  /** admin view: include hidden + removed products */
  includeAll?: boolean
}

export async function listAccessories(opts: ListOptions = {}): Promise<AccessoryView[]> {
  const { overrides, customs } = await loadState()

  let items: AccessoryView[] = [
    ...ACCESSORY_CATALOG.map(item => applyOverride(item, overrides.get(item.id))),
    ...customs,
  ]

  if (!opts.includeAll) {
    items = items.filter(i => i.visible && !i.removed)
  }
  if (opts.homeSection) {
    items = items.filter(i => i.homeSection === opts.homeSection)
  }
  if (opts.search) {
    const words = normalizeSearchText(opts.search)
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8)
    if (words.length) {
      items = items.filter(i => {
        const hay = `${i.name} ${i.category} ${i.description} ${i.price}`.toLowerCase()
        return words.every(w => hay.includes(w))
      })
    }
  }
  return items
}

/** Used by orders: resolves a catalog or custom accessory (null if missing/removed). */
export async function findAccessoryView(id: string): Promise<AccessoryView | null> {
  const { overrides, customs } = await loadState()
  if (isCatalogId(id)) {
    const base = CATALOG_BY_ID.get(id)
    if (!base) return null
    const view = applyOverride(base, overrides.get(id))
    return view.removed ? null : view
  }
  return customs.find(c => c.id === id) ?? null
}

// ---------------------------------------------------------------------------
// Override writes
// ---------------------------------------------------------------------------

async function findOverride(itemId: string): Promise<{ doc: any; dbIndex: number } | null> {
  const connections = getAllConnections()
  for (let i = 0; i < connections.length; i++) {
    try {
      const doc = await getCatalogOverrideModel(connections[i]).findOne({ itemId })
      if (doc) return { doc, dbIndex: i }
    } catch {
      /* try next database */
    }
  }
  return null
}

export type OverridePatch = Partial<
  Pick<AccessoryView, 'name' | 'price' | 'description' | 'category' | 'homeSection' | 'photos' | 'visible'>
> & { removed?: boolean }

/**
 * Saves only what differs from the code defaults. If nothing differs any more,
 * the override document is deleted (frees the space again).
 */
export async function saveOverride(itemId: string, patch: OverridePatch): Promise<AccessoryView | null> {
  const base = CATALOG_BY_ID.get(itemId)
  if (!base) return null

  const existing = await findOverride(itemId)
  const current: Record<string, unknown> = existing ? existing.doc.toObject() : {}

  const next: Record<string, unknown> = { ...current }
  const setOrClear = (key: string, value: unknown, baseline: unknown) => {
    if (value === undefined) return
    if (JSON.stringify(value) === JSON.stringify(baseline)) delete next[key]
    else next[key] = value
  }

  setOrClear('name', patch.name?.trim(), base.name)
  setOrClear('price', patch.price, base.price)
  setOrClear('description', patch.description?.trim(), '')
  setOrClear('category', patch.category?.trim(), base.category)
  setOrClear('homeSection', patch.homeSection ?? undefined, base.homeSection)
  setOrClear('photos', patch.photos, [])
  setOrClear('visible', patch.visible, true)
  setOrClear('removed', patch.removed, false)

  const meaningfulKeys = Object.keys(next).filter(k => !['_id', '__v', 'itemId', 'dbIndex'].includes(k))

  if (meaningfulKeys.length === 0) {
    if (existing) {
      await DatabaseRouter.deleteFromDatabase(
        existing.dbIndex,
        async connection => getCatalogOverrideModel(connection).deleteOne({ itemId }),
        'catalogOverride'
      )
    }
    invalidateAccessoryCache()
    return applyOverride(base, undefined)
  }

  const fields: Record<string, unknown> = {}
  for (const k of meaningfulKeys) fields[k] = next[k]

  if (existing) {
    await DatabaseRouter.updateOnDatabase(
      existing.dbIndex,
      async connection =>
        getCatalogOverrideModel(connection).replaceOne(
          { itemId },
          { itemId, dbIndex: existing.dbIndex, ...fields }
        ),
      'catalogOverride'
    )
  } else {
    await DatabaseRouter.createWithFailover(async (connection, dbIndex) => {
      const doc = new (getCatalogOverrideModel(connection))({ itemId, dbIndex, ...fields })
      await doc.save()
      return doc
    }, 'catalogOverride')
  }

  invalidateAccessoryCache()
  const { overrides } = await loadState()
  return applyOverride(base, overrides.get(itemId))
}

/** Throws away every admin change to a built-in product (also un-removes it). */
export async function resetOverride(itemId: string): Promise<AccessoryView | null> {
  const base = CATALOG_BY_ID.get(itemId)
  if (!base) return null
  const existing = await findOverride(itemId)
  if (existing) {
    await DatabaseRouter.deleteFromDatabase(
      existing.dbIndex,
      async connection => getCatalogOverrideModel(connection).deleteOne({ itemId }),
      'catalogOverride'
    )
  }
  invalidateAccessoryCache()
  return applyOverride(base, undefined)
}
