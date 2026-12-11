'use client'

export type CatalogSortValue = 'default' | 'price-asc' | 'price-desc'

export function orderCatalogPage<T extends { price: number }>(items: T[], sort: CatalogSortValue) {
  if (sort === 'default') return items
  const direction = sort === 'price-asc' ? 1 : -1
  return [...items].sort((a, b) => direction * (a.price - b.price))
}

export default function CatalogSort({ value, onChange }: {
  value: CatalogSortValue
  onChange: (value: CatalogSortValue) => void
}) {
  return (
    <label className="catalog-sort">
      <span>ترتيب هذه الصفحة</span>
      <select value={value} onChange={event => onChange(event.target.value as CatalogSortValue)}>
        <option value="default">الترتيب الافتراضي</option>
        <option value="price-asc">السعر: من الأقل للأعلى</option>
        <option value="price-desc">السعر: من الأعلى للأقل</option>
      </select>
    </label>
  )
}
