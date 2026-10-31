/**
 * Frontend API wrapper for communicating with the backend.
 * All requests include credentials for cookie-based JWT auth.
 */

import { authHeaders, setAdminToken, clearAdminToken } from '@/lib/admin-token'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface ApiRequestOptions extends RequestInit {
  // Extends the standard fetch options
}

async function apiRequest<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const url = `${API_URL}${endpoint}`

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...options.headers,
    },
    credentials: 'include', // Include cookies for JWT auth
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error || `API error: ${response.status}`)
  }

  return response.json()
}

export const api = {
  // Products
  get_products: (search?: string, page?: number, limit?: number, homeSection?: string) => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (homeSection) params.append('homeSection', homeSection)
    if (page) params.append('page', page.toString())
    if (limit) params.append('limit', limit.toString())
    const queryString = params.toString()
    return apiRequest<{ items: any[]; total: number; page: number; pages: number }>(
      queryString ? `/api/products?${queryString}` : '/api/products'
    )
  },
  get_product: (id: string) => apiRequest<any>(`/api/products/${id}`),
  create_product: (data: any) => apiRequest<any>('/api/products', { method: 'POST', body: JSON.stringify(data) }),
  bulk_create_products: (items: any[]) =>
    apiRequest<any>('/api/products/bulk', { method: 'POST', body: JSON.stringify({ items }) }),
  update_product: (id: string, data: any) =>
    apiRequest<any>(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete_product: (id: string) => apiRequest<any>(`/api/products/${id}`, { method: 'DELETE' }),

  // Hero Slides
  get_hero_slides: () => apiRequest<any[]>('/api/hero-slides'),
  create_hero_slide: (data: any) =>
    apiRequest<any>('/api/hero-slides', { method: 'POST', body: JSON.stringify(data) }),
  update_hero_slide: (id: string, data: any) =>
    apiRequest<any>(`/api/hero-slides/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete_hero_slide: (id: string) =>
    apiRequest<{ success: boolean }>(`/api/hero-slides/${id}`, { method: 'DELETE' }),
  reorder_hero_slides: (ids: string[]) =>
    apiRequest<{ success: boolean }>('/api/hero-slides/reorder', {
      method: 'PUT',
      body: JSON.stringify({ ids }),
    }),

  // Categories
  get_categories: () => apiRequest<any[]>('/api/categories'),
  update_category: (slug: string, data: any) =>
    apiRequest<any>(`/api/categories/${slug}`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Orders
  create_order: (data: any) => apiRequest<any>('/api/orders', { method: 'POST', body: JSON.stringify(data) }),
  get_orders: (status?: string, page?: number, limit?: number, paymentStatus?: string) => {
    const params = new URLSearchParams()
    if (status) params.append('status', status)
    if (paymentStatus) params.append('paymentStatus', paymentStatus)
    if (page) params.append('page', page.toString())
    if (limit) params.append('limit', limit.toString())
    const queryString = params.toString()
    return apiRequest<{ items: any[]; total: number; page: number; pages: number }>(
      queryString ? `/api/orders?${queryString}` : '/api/orders'
    )
  },
  get_order: (id: string) => apiRequest<any>(`/api/orders/${id}`),
  update_order_status: (id: string, status: string) =>
    apiRequest<any>(`/api/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  update_payment_status: (id: string, paymentStatus: string) =>
    apiRequest<any>(`/api/orders/${id}/payment`, { method: 'PATCH', body: JSON.stringify({ paymentStatus }) }),
  get_payment_methods: () => apiRequest<{ methods: any[] }>('/api/payment-methods'),

  // Addons
  get_addons: (compatibleWith?: string) => {
    const query = compatibleWith ? `?compatibleWith=${encodeURIComponent(compatibleWith)}` : ''
    return apiRequest<{ items: any[]; total: number; page: number; pages: number } | any[]>(`/api/addons${query}`)
  },
  create_addon: (data: any) => apiRequest<any>('/api/addons', { method: 'POST', body: JSON.stringify(data) }),
  update_addon: (id: string, data: any) =>
    apiRequest<any>(`/api/addons/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete_addon: (id: string) => apiRequest<any>(`/api/addons/${id}`, { method: 'DELETE' }),

  // Accessories
  get_accessories: (search?: string, page?: number, limit?: number, homeSection?: string) => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (homeSection) params.append('homeSection', homeSection)
    if (page) params.append('page', page.toString())
    if (limit) params.append('limit', limit.toString())
    const queryString = params.toString()
    return apiRequest<{ items: any[]; total: number; page: number; pages: number }>(
      queryString ? `/api/accessories?${queryString}` : '/api/accessories'
    )
  },
  get_accessory: (id: string) => apiRequest<any>(`/api/accessories/${id}`),
  create_accessory: (data: any) => apiRequest<any>('/api/accessories', { method: 'POST', body: JSON.stringify(data) }),
  update_accessory: (id: string, data: any) =>
    apiRequest<any>(`/api/accessories/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete_accessory: (id: string) => apiRequest<any>(`/api/accessories/${id}`, { method: 'DELETE' }),
  // Admin: every product incl. hidden + removed built-in ones
  get_admin_accessories: () =>
    apiRequest<{ items: any[]; total: number }>('/api/admin/accessories'),
  // Restore a built-in product to its original (code) values
  restore_accessory: (id: string) =>
    apiRequest<any>(`/api/accessories/${id}/restore`, { method: 'POST' }),

  // Shipping Rates
  get_shipping_rates: () => apiRequest<any[]>('/api/shipping-rates'),
  update_shipping_rate: (governorate: string, data: { cost?: number; estimatedDays?: number; active?: boolean }) =>
    apiRequest<any>(`/api/shipping-rates/${encodeURIComponent(governorate)}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Inventory
  get_inventory: (category?: string, lowStock?: boolean) => {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    if (lowStock) params.append('lowStock', 'true')
    const query = params.toString()
    return apiRequest<any[]>(query ? `/api/inventory?${query}` : '/api/inventory')
  },
  adjust_inventory: (data: {
    itemType: 'laptop' | 'addon' | 'accessory'
    itemId: string
    quantity: number
    reason: string
    stockStatus?: string
  }) => apiRequest<any>('/api/inventory', { method: 'PATCH', body: JSON.stringify(data) }),
  get_inventory_logs: () => apiRequest<any[]>('/api/inventory/logs'),

  // Spec Options
  get_spec_options: (type?: string) =>
    apiRequest<any[]>(type ? `/api/spec-options?type=${encodeURIComponent(type)}` : '/api/spec-options'),
  create_spec_option: (data: any) =>
    apiRequest<any>('/api/spec-options', { method: 'POST', body: JSON.stringify(data) }),
  update_spec_option: (id: string, data: any) =>
    apiRequest<any>(`/api/spec-options/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete_spec_option: (id: string) => apiRequest<any>(`/api/spec-options/${id}`, { method: 'DELETE' }),

  // Pricelist (live, built automatically from visible laptop products)
  get_pricelist_live: () =>
    apiRequest<{ items: any[]; total: number; updatedAt: string; signature?: string }>(
      '/api/pricelist-live'
    ),

  // Pre-generated price list PDF (built once by the admin, downloaded instantly by customers)
  get_pricelist_pdf_meta: () =>
    apiRequest<{
      exists: boolean
      fileName?: string
      sizeBytes?: number
      itemCount?: number
      signature?: string
      updatedAt?: string
    }>('/api/pricelist-pdf/meta'),
  pricelist_pdf_url: () => `${API_URL}/api/pricelist-pdf`,
  publish_pricelist_pdf: async (blob: Blob, itemCount: number, signature: string) => {
    // Never hang silently: abort after 2 minutes and show a clear error.
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 120_000)
    const response = await fetch(`${API_URL}/api/pricelist-pdf`, {
      method: 'POST',
      body: blob,
      credentials: 'include',
      signal: controller.signal,
      headers: {
        ...authHeaders(),
        'Content-Type': 'application/pdf',
        'X-Item-Count': String(itemCount),
        'X-Signature': signature,
      },
    })
      .catch(err => {
        if (err?.name === 'AbortError') throw new Error('انتهت مهلة رفع الملف، تحقق من الاتصال وحاول مرة أخرى')
        throw err
      })
      .finally(() => clearTimeout(timer))
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || `API error: ${response.status}`)
    }
    return response.json() as Promise<{ success: boolean; updatedAt: string }>
  },

  // Pricelist (legacy Excel/AI-based system, kept for backward compatibility)
  get_pricelist: () => apiRequest<any>('/api/pricelist'),
  get_admin_pricelist: () => apiRequest<any>('/api/pricelist/admin'),
  update_pricelist_item: (pricelistId: string, itemId: string, data: any) =>
    apiRequest<any>(`/api/pricelist/${pricelistId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete_pricelist_item: (pricelistId: string, itemId: string) =>
    apiRequest<any>(`/api/pricelist/${pricelistId}/items/${itemId}`, {
      method: 'DELETE',
    }),
  delete_all_pricelist_items: (pricelistId: string) =>
    apiRequest<any>(`/api/pricelist/${pricelistId}/items`, {
      method: 'DELETE',
    }),
  export_pricelist: async (pricelistId: string) => {
    const response = await fetch(`${API_URL}/api/pricelist/${pricelistId}/export`, {
      method: 'GET',
      credentials: 'include',
      headers: authHeaders(),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || `API error: ${response.status}`)
    }
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pricelist_exported_${Date.now()}.xlsx`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  },
  export_pricelist_v2: async (pricelistId: string) => {
    const response = await fetch(`${API_URL}/api/pricelist/${pricelistId}/export-v2`, {
      method: 'GET',
      credentials: 'include',
      headers: authHeaders(),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || `API error: ${response.status}`)
    }
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pricelist_catalog_${Date.now()}.xlsx`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  },
  upload_pricelist: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${API_URL}/api/pricelist`, {
      method: 'POST',
      body: formData,
      credentials: 'include', // Include cookies for JWT auth
      headers: authHeaders(),
      // Omit Content-Type header so browser sets multipart boundary
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || `API error: ${response.status}`)
    }

    return response.json()
  },


  // Dashboard
  get_dashboard_stats: () => apiRequest<any>('/api/dashboard-stats'),

  // Settings
  get_settings: () => apiRequest<{ vodafoneCashNumber: string; instapayNumber: string; activeUploadThingTokenIndex: number; senderEmail: string; senderEmailAppPassword: string }>('/api/settings'),
  update_settings: (data: { vodafoneCashNumber: string; instapayNumber: string; activeUploadThingTokenIndex?: number; senderEmail?: string; senderEmailAppPassword?: string }) =>
    apiRequest<any>('/api/settings', { method: 'POST', body: JSON.stringify(data) }),

  // Admin Auth
  login: async (username: string, password: string) => {
    const res = await apiRequest<any>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    if (res?.token) setAdminToken(res.token)
    return res
  },
  logout: async () => {
    try {
      return await apiRequest<any>('/admin/logout', { method: 'POST' })
    } finally {
      clearAdminToken()
    }
  },
}

export default api
