'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Accessory, Product } from '@/lib/types'

type CatalogPage<T> = T[] | { items: T[]; pages: number }
type Catalog<T> = { items: T[]; complete: boolean }

function pageItems<T>(page: CatalogPage<T>): T[] {
  return Array.isArray(page) ? page : page.items ?? []
}

export function useHomeCatalog() {
  const [laptops, setLaptops] = useState<Catalog<Product>>({ items: [], complete: false })
  const [accessories, setAccessories] = useState<Catalog<Accessory>>({ items: [], complete: false })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadCatalog<T>(
      fetchPage: (page: number) => Promise<CatalogPage<T>>,
      publish: (catalog: Catalog<T>) => void,
    ) {
      const first = await fetchPage(1)
      if (!active) return

      const items = pageItems(first)
      const pages = Array.isArray(first) ? 1 : first.pages || 1
      publish({ items, complete: pages === 1 })
      if (pages === 1) return

      const remaining = await Promise.all(
        Array.from({ length: pages - 1 }, (_, index) => fetchPage(index + 2)),
      )
      if (active) publish({ items: items.concat(remaining.flatMap(pageItems)), complete: true })
    }

    // Keep the first page visible if a later page fails. Counts require a complete catalog.
    void Promise.allSettled([
      loadCatalog<Product>(page => api.get_products('', page, 100), catalog => {
        setLaptops(catalog)
        setLoading(false)
      }),
      loadCatalog<Accessory>(page => api.get_accessories('', page, 200), setAccessories),
    ]).then(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [])

  return { laptops, accessories, loading }
}
