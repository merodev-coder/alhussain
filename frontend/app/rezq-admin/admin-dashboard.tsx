'use client'

import AdminDialog from './admin-dialog'

import { useState, useMemo, useEffect } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { PanelRightClose, PanelRightOpen, ArrowLeft } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { panelTransition } from '@/lib/motion-presets'
import Image from 'next/image'
import Link from 'next/link'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  Search,
  ChevronDown,
  X,
  Check,
  CheckCircle,
  Truck,
  Clock,
  Ban,
  Eye,
  Menu,
  ExternalLink,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  PlusCircle,
  Headphones,
  Boxes,
  Loader2,
  LayoutGrid,
} from 'lucide-react'
import type { Order } from '@/lib/types'
import { cn } from '@/lib/utils'
import { clientLogger } from '@/lib/client-logger'

import { DashboardTutorial } from './dashboard-tutorial'
import { dashboardTutorials } from './dashboardTutorials'
import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/lib/api'
import { Sparkles } from 'lucide-react'

function TabLoading() {
  return (
    <div role="status" aria-label="جاري التحميل" className="space-y-3">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  )
}

const ProductsTab = dynamic(() => import('./products-tab'), { loading: TabLoading })
const PricelistTab = dynamic(() => import('./pricelist-tab'), { loading: TabLoading })
const AddonsTab = dynamic(() => import('./addons-tab'), { loading: TabLoading })
const AccessoriesTab = dynamic(() => import('./accessories-tab'), { loading: TabLoading })
const ShippingTab = dynamic(() => import('./shipping-tab'), { loading: TabLoading })
const InventoryTab = dynamic(() => import('./inventory-tab'), { loading: TabLoading })
const PaymentsTab = dynamic(() => import('./payments-tab'), { loading: TabLoading })
const SettingsTab = dynamic(() => import('./settings-tab'), { loading: TabLoading })
const HeroSlidesTab = dynamic(() => import('./hero-slides-tab'), { loading: TabLoading })
const CategoriesTab = dynamic(() => import('./categories-tab'), { loading: TabLoading })

interface AdminDashboardProps {
  onLogout: () => void
}

// ─── Types ────────────────────────────────────────────────────────────────────

type OrderStatus = Order['status']

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  pending: {
    label: 'قيد الانتظار',
    className: 'bg-amber-100 text-amber-700',
    icon: Clock,
  },
  confirmed: {
    label: 'مؤكد',
    className: 'bg-blue-100 text-blue-700',
    icon: Check,
  },
  declined: {
    label: 'مرفوض',
    className: 'bg-red-100 text-red-600',
    icon: Ban,
  },
  shipped: {
    label: 'تم الشحن',
    className: 'bg-purple-100 text-purple-700',
    icon: Truck,
  },
  completed: {
    label: 'مكتمل',
    className: 'bg-green-100 text-green-700',
    icon: Check,
  },
}

const STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'completed', 'declined']

const NAV_ITEMS = [
  { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard, tutorialUrl: dashboardTutorials.home },
  { id: 'hero', label: 'سلايدر الرئيسية', icon: Sparkles, tutorialUrl: dashboardTutorials.sliders },
  { id: 'categories', label: 'فئات الرئيسية', icon: LayoutGrid, tutorialUrl: dashboardTutorials.categories },
  { id: 'payments', label: 'مراجعة الدفع', icon: CreditCard, tutorialUrl: dashboardTutorials.paymentReview },
  { id: 'orders', label: 'الطلبات', icon: ShoppingBag, tutorialUrl: dashboardTutorials.orders },
  { id: 'products', label: 'المنتجات', icon: Package, tutorialUrl: dashboardTutorials.products },
  { id: 'addons', label: 'الإضافات', icon: PlusCircle, tutorialUrl: dashboardTutorials.addons },
  { id: 'accessories', label: 'الإكسسوارات', icon: Headphones, tutorialUrl: dashboardTutorials.accessories },
  { id: 'inventory', label: 'الجرد والمخزون', icon: Boxes, tutorialUrl: dashboardTutorials.inventory },
  { id: 'shipping', label: 'الشحن والمحافظات', icon: Truck, tutorialUrl: dashboardTutorials.shipping },
  { id: 'pricelist', label: 'قائمة الأسعار', icon: FileText, tutorialUrl: dashboardTutorials.priceList },
  { id: 'settings', label: 'الإعدادات', icon: Settings, tutorialUrl: dashboardTutorials.settings },
] as const

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string
  value: string | number
  sub?: string
  accent?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-lg border border-hairline p-3 sm:p-5 flex flex-col gap-1 min-w-0',
        accent ? 'bg-inverse-canvas text-white' : 'bg-canvas'
      )}
    >
      <p className={cn('font-body text-xs', accent ? 'text-white/70' : 'text-ink-muted')}>{label}</p>
      <p className={cn('font-sans font-extrabold text-xl tabular-nums sm:text-3xl', accent ? 'text-white' : 'text-ink')}>{value}</p>
      {sub && (
        <p className={cn('font-body text-xs', accent ? 'text-white/75' : 'text-ink-muted')}>{sub}</p>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status]
  const Icon = meta.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-body font-medium px-2.5 py-1 rounded-full',
        meta.className
      )}
    >
      <Icon className="w-3 h-3" />
      {meta.label}
    </span>
  )
}

// ─── Order Detail Modal ───────────────────────────────────────────────────────

function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
}: {
  order: Order
  onClose: () => void
  onStatusChange: (id: string, status: OrderStatus) => void
}) {
  const [paymentAction, setPaymentAction] = useState<'confirming' | 'rejecting' | null>(null)
  const [receiptImage, setReceiptImage] = useState<string | null>(null)

  // Log order ID for debugging
  clientLogger.log('OrderDetailModal opened with order ID:', order.id)

  const PAYMENT_METHOD_LABELS: Record<string, string> = {
    vodafone_cash: 'فودافون كاش',
    instapay: 'إنستا باي',
  }

  const handlePaymentAction = async (action: 'confirm' | 'reject') => {
    setPaymentAction(action === 'confirm' ? 'confirming' : 'rejecting')
    try {
      await api.update_payment_status(order.id, action === 'confirm' ? 'confirmed' : 'rejected')
      onStatusChange(order.id, action === 'confirm' ? 'confirmed' : 'declined')
      onClose()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'فشل تحديث حالة الدفع')
    } finally {
      setPaymentAction(null)
    }
  }

  // Calculate expected transfer amount
  const expectedTransferAmount = order.isCashOnDelivery ? (order.depositAmount || 0) : order.total

  return (
    <AdminDialog title="تفاصيل الطلب" onClose={onClose} className="sm:max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between px-3 sm:px-6 py-3 border-b border-hairline sticky top-0 bg-canvas z-10">
          <h2 className="font-sans font-bold text-ink text-lg">
            طلب رقم <span className="text-brand-primary">{order.orderNumber || order.id}</span>
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface-1 flex items-center justify-center transition-colors"
            aria-label="إغلاق">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status badges */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-body text-sm text-ink-muted">الحالة الحالية:</span>
            <StatusBadge status={order.status} />
            {order.paymentStatus && (
              <>
                <span className="font-body text-sm text-ink-muted">حالة الدفع:</span>
                <span className={cn(
                  'inline-flex items-center gap-1 text-xs font-body font-medium px-2.5 py-1 rounded-full',
                  order.paymentStatus === 'confirmed' ? 'bg-green-100 text-green-700' :
                  order.paymentStatus === 'rejected' ? 'bg-red-100 text-red-600' :
                  'bg-amber-100 text-amber-700'
                )}>
                  {order.paymentStatus === 'confirmed' ? 'مؤكد' :
                   order.paymentStatus === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                </span>
              </>
            )}
          </div>

          {/* Customer Info */}
          <div className="bg-surface-1 rounded-xl p-4 space-y-3">
            <h3 className="font-sans font-bold text-ink text-sm">بيانات العميل</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0">
                  <span className="font-sans font-bold text-brand-primary text-xs">
                    {order.customerName.charAt(0)}
                  </span>
                </div>
                <span className="font-body text-sm text-ink">{order.customerName}</span>
              </div>
              <a
                href={`tel:${order.phone}`}
                className="flex items-center gap-2 font-body text-sm text-brand-primary hover:underline"
              >
                <Phone className="w-4 h-4" />
                {order.phone}
              </a>
              {order.deliveryMethod === 'shipping' && (
                <div className="flex items-start gap-2 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                  <span className="font-body text-sm text-ink-muted">
                    {order.address}، {order.governorate}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="font-body text-xs text-ink-muted bg-surface-2 px-2 py-0.5 rounded-md">
                  {order.deliveryMethod === 'pickup' ? 'استلام من المتجر' : 'شحن للمنزل'}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-surface-1 rounded-xl p-4 space-y-3">
            <h3 className="font-sans font-bold text-ink text-sm">معلومات الدفع</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-ink-muted">طريقة الدفع:</span>{' '}
                <strong className="text-ink">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod || ''] || order.paymentMethod || 'غير محدد'}
                </strong>
                {order.isCashOnDelivery && (
                  <span className="mr-2 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-body font-semibold">
                    دفع عند الاستلام
                  </span>
                )}
              </div>
              {order.isCashOnDelivery && (
                <div>
                  <span className="text-ink-muted">مبلغ التأمين:</span>{' '}
                  <strong className="text-brand-primary font-sans text-sm">
                    {(order.depositAmount || 0).toLocaleString('ar-EG')} ج.م
                  </strong>
                </div>
              )}
              <div>
                <span className="text-ink-muted">المبلغ المطلوب تحويله:</span>{' '}
                <strong className="text-brand-primary font-sans text-sm">
                  {expectedTransferAmount.toLocaleString('ar-EG')} ج.م
                </strong>
              </div>
              {order.isCashOnDelivery && (
                <div>
                  <span className="text-ink-muted">المتبقي عند الاستلام:</span>{' '}
                  <strong className="text-ink font-sans text-sm">
                    {(order.total - (order.depositAmount || 0)).toLocaleString('ar-EG')} ج.م
                  </strong>
                </div>
              )}
            </div>
          </div>

          {/* Receipt Photo */}
          {order.depositPhotoUrl && (
            <div className="bg-surface-1 rounded-xl p-4 space-y-3">
              <h3 className="font-sans font-bold text-ink text-sm">صورة إيصال التحويل</h3>
              <div
                onClick={() => setReceiptImage(order.depositPhotoUrl!)}
                className="relative w-full h-64 rounded-xl overflow-hidden border border-hairline bg-canvas cursor-pointer group"
              >
                <Image
                  src={order.depositPhotoUrl}
                  alt="إيصال الدفع"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-body gap-1">
                  <Eye className="w-4 h-4" />
                  تكبير الصورة
                </div>
              </div>
            </div>
          )}

          {/* Order Items */}
          <div>
            <h3 className="font-sans font-bold text-ink text-sm mb-3">المنتجات</h3>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex gap-3 bg-surface-1 rounded-[16px] p-3 items-center">
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm font-semibold text-ink line-clamp-1">{item.name}</p>
                    <p className="font-body text-xs text-ink-muted">السعر عند الطلب: {item.priceAtOrder || item.price} ج.م</p>
                    <p className="font-body text-xs text-ink-muted">الكمية: × {item.qty}</p>
                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <div className="mt-1 text-xs text-ink-muted">
                        <span>الإضافات: </span>
                        {item.selectedAddons.map((addon, aIdx) => (
                          <span key={aIdx}>{addon.name} ({addon.price} ج.م × {addon.qty}){aIdx < (item.selectedAddons?.length || 0) - 1 ? ', ' : ''}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="font-sans font-bold text-sm text-ink shrink-0">
                    {((item.priceAtOrder || item.price) * item.qty).toLocaleString('ar-EG')} ج.م
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-hairline">
              <span className="font-body text-sm text-ink-muted">الإجمالي</span>
              <span className="font-sans font-bold text-xl text-brand-primary">
                {order.total.toLocaleString('ar-EG')} ج.م
              </span>
            </div>
          </div>

          {/* Payment Verification Actions */}
          {order.paymentStatus === 'pending_verification' && (
            <div className="bg-surface-1 rounded-xl p-4 space-y-3">
              <h3 className="font-sans font-bold text-ink text-sm">مراجعة الدفع</h3>
              <p className="font-body text-xs text-ink-muted">
                تحقق من المبلغ المحول ({expectedTransferAmount.toLocaleString('ar-EG')} ج.م) مع الإيصال المرفق، ثم تأكد أو ارفض الدفع.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handlePaymentAction('reject')}
                  disabled={paymentAction === 'rejecting'}
                  className="flex-1 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-sans font-bold text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Ban className="w-4 h-4" />
                  رفض الدفع
                </button>
                <button
                  onClick={() => handlePaymentAction('confirm')}
                  disabled={paymentAction === 'confirming'}
                  className="flex-1 py-2.5 rounded-xl bg-green-600 text-white hover:bg-green-700 font-sans font-bold text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  تأكيد الدفع
                </button>
              </div>
            </div>
          )}

          {/* Order Status Actions */}
          <div>
            <h3 className="font-sans font-bold text-ink text-sm mb-3">تغيير حالة الطلب</h3>
            <div className="flex flex-wrap gap-2">
              {STATUS_FLOW.filter(s => s !== order.status).map(s => {
                const meta = STATUS_META[s]
                return (
                  <button
                    key={s}
                    onClick={() => {
                      onStatusChange(order.id, s)
                      onClose()
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-xs font-body font-medium border border-hairline hover:shadow-sm transition-all',
                      meta.className
                    )}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      {receiptImage && (
        <AdminDialog title="إيصال الدفع" onClose={() => setReceiptImage(null)} className="sm:max-w-2xl p-2">
          <div className="flex items-center justify-between p-2">
            <a href={receiptImage} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-bold text-brand-primary hover:underline">
              <ExternalLink size={16} aria-hidden="true" /> فتح الصورة الأصلية
            </a>
            <button type="button" aria-label="إغلاق" onClick={() => setReceiptImage(null)} className="grid size-10 place-items-center rounded-lg hover:bg-surface-1"><X size={18} /></button>
          </div>
          <div className="relative h-[65dvh] w-full"><Image src={receiptImage} alt="إيصال الدفع" sizes="640px" fill className="object-contain" /></div>
        </AdminDialog>
      )}
    </AdminDialog>
  )
}

function OrdersTab() {
  const [allOrders, setAllOrders] = useState<Order[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true)
        setError('')
        const statusParam = statusFilter === 'all' ? undefined : statusFilter
        const data = await api.get_orders(statusParam, page)
        // Backend always returns paginated response shape now
        const orders = data?.items || []
        setAllOrders(orders)
        setTotalPages(data?.pages || 1)
      } catch (err) {
        clientLogger.error('Failed to fetch orders:', err)
        setError(err instanceof Error ? err.message : 'فشل تحميل الطلبات من الخادم')
        setAllOrders([])
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [page, statusFilter])

  const retry = async () => {
    try {
      setLoading(true)
      setError('')
      const statusParam = statusFilter === 'all' ? undefined : statusFilter
      const data = await api.get_orders(statusParam, page)
      // Backend always returns paginated response shape now
      const orders = data?.items || []
      setAllOrders(orders)
      setTotalPages(data?.pages || 1)
    } catch (err) {
      clientLogger.error('Failed to fetch orders:', err)
      setError(err instanceof Error ? err.message : 'فشل تحميل الطلبات من الخادم')
      setAllOrders([])
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: string, status: OrderStatus) => {
    try {
      await api.update_order_status(id, status)
      setAllOrders(prev => prev.map(o => (o.id === id ? { ...o, status } : o)))
    } catch (err) {
      clientLogger.error('Failed to update order status:', err)
      alert('فشل تحديث حالة الطلب')
    }
  }

  const filtered = useMemo(() => {
    return allOrders.filter(o => {
      const matchSearch =
        search.trim().length === 0 ||
        o.id.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName.includes(search) ||
        o.phone.includes(search)
      return matchSearch
    })
  }, [allOrders, search])

  if (loading && allOrders.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-100 border border-red-300 rounded-xl p-6 inline-block max-w-md">
          <p className="font-body text-red-700 mb-4">{error}</p>
          <button
            onClick={retry}
            className="px-4 py-2 bg-brand-primary text-white rounded-lg font-body text-sm hover:bg-brand-primary/90 transition-colors"
          >
            إعادة محاولة
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-sans font-bold text-ink text-2xl">الطلبات</h2>
          <p className="font-body text-sm text-ink-muted">{allOrders.length} طلب إجمالي</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
          <input
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="ابحث برقم الطلب، الاسم، أو الهاتف..."
            className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-hairline font-body text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-[#0EA8A3]/30"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'pending', 'confirmed', 'shipped', 'completed', 'declined'] as const).map(s => (
            <button
              key={s}
              onClick={() => {
                setStatusFilter(s)
                setPage(1)
              }}
              className={cn(
                'px-3 py-2 rounded-full text-xs font-body font-medium transition-colors',
                statusFilter === s
                  ? 'bg-brand-primary text-white'
                  : 'bg-surface-1 text-ink-muted hover:bg-surface-2'
              )}
            >
              {s === 'all' ? 'الكل' : STATUS_META[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-canvas border border-hairline rounded-xl overflow-hidden">
        {/* Table Header */}
        <div className="hidden md:grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-4 px-5 py-3 bg-surface-1 border-b border-hairline text-xs font-body font-semibold text-ink-muted">
          <span>رقم الطلب</span>
          <span>العميل</span>
          <span>المنتجات</span>
          <span>الإجمالي</span>
          <span>الحالة</span>
          <span>إجراء</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingBag className="w-10 h-10 text-ink-muted mx-auto mb-3" />
            <p className="font-body text-ink-muted text-sm">لا توجد طلبات مطابقة</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-hairline">
              {filtered.map(order => (
                <div
                  key={order.id}
                  className="grid grid-cols-1 md:grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-3 md:gap-4 px-5 py-4 items-center hover:bg-surface-1 transition-colors"
                >
                  {/* ID */}
                  <span className="font-sans font-bold text-brand-primary text-sm">{order.id}</span>
                  {/* Customer */}
                  <div>
                    <p className="font-body text-sm text-ink font-semibold">{order.customerName}</p>
                    <p className="font-body text-xs text-ink-muted">{order.phone}</p>
                  </div>
                  {/* Items */}
                  <p className="font-body text-xs text-ink-muted line-clamp-1">
                    {order.items.map(i => `${i.name} (×${i.qty})`).join('، ')}
                  </p>
                  {/* Total */}
                  <span className="font-sans font-bold text-sm text-ink">
                    {order.total.toLocaleString('ar-EG')} ج.م
                  </span>
                  {/* Status */}
                  <StatusBadge status={order.status} />
                  {/* Action */}
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-1 text-xs font-body text-brand-primary hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    عرض
                  </button>
                </div>
              ))}
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 p-4 border-t border-hairline">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-full border border-hairline font-body text-sm text-ink hover:bg-surface-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  السابق
                </button>
                <span className="font-body text-sm text-ink-muted">
                  الصفحة {page} من {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-full border border-hairline font-body text-sm text-ink hover:bg-surface-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={allOrders.find(o => o.id === selectedOrder.id)!}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={updateStatus}
        />
      )}
    </div>
  )
}

// ─── Dashboard Tab ────────────────────────────────────────────────────────────

function DashboardTab({ onNavigate }: { onNavigate: (tab: 'orders' | 'products' | 'inventory') => void }) {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [products, setProducts] = useState<any[]>([])
  const [productsLoading, setProductsLoading] = useState(false)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await api.get_dashboard_stats()
        setStats(data)
      } catch (err) {
        clientLogger.error('Failed to fetch dashboard stats:', err)
        setError(err instanceof Error ? err.message : 'فشل تحميل البيانات من الخادم')
        setStats(null)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProductsLoading(true)
        const data = await api.get_products()
        // Backend always returns paginated response shape now
        const products = data?.items || []
        setProducts(products)
      } catch (err) {
        clientLogger.error('Failed to fetch products:', err)
        setProducts([])
      } finally {
        setProductsLoading(false)
      }
    }

    fetchProducts()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-100 border border-red-300 rounded-xl p-6 inline-block max-w-md">
          <p className="font-body text-red-700 mb-4">{error}</p>
          <button
            onClick={() => {
              setLoading(true)
              setError('')
              api.get_dashboard_stats()
                .then(data => setStats(data))
                .catch(err => {
                  clientLogger.error('Retry failed:', err)
                  setError(err instanceof Error ? err.message : 'فشل تحميل البيانات')
                })
                .finally(() => setLoading(false))
            }}
            className="px-4 py-2 bg-brand-primary text-white rounded-lg font-body text-sm hover:bg-brand-primary/90 transition-colors"
          >
            إعادة محاولة
          </button>
        </div>
      </div>
    )
  }

  const stats_ = stats || {
    totalRevenue: 0,
    totalOrders: 0,
    ordersByStatus: { pending: 0, confirmed: 0, declined: 0, shipped: 0, completed: 0 },
    recentOrders: [],
    totalProducts: 0,
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-sans text-xl font-extrabold sm:text-2xl">لوحة التحكم</h2>
          <p className="mt-1 text-sm text-ink-muted">تابع المبيعات والطلبات وتوفر المنتجات.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {([
            ['orders', 'عرض الطلبات'],
            ['products', 'إدارة المنتجات'],
            ['inventory', 'عرض المخزون'],
          ] as const).map(([tab, label]) => (
            <button type="button" key={tab} onClick={() => onNavigate(tab)} className="action-link">
              {label} <ArrowLeft size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
        <StatCard
          label="إجمالي الإيرادات"
          value={stats_.totalRevenue.toLocaleString('ar-EG')}
          sub="ج.م"
          accent
        />
        <StatCard label="إجمالي الطلبات" value={stats_.totalOrders} sub="طلب" />
        <StatCard label="قيد الانتظار" value={stats_.ordersByStatus.pending} sub="طلب جديد" />
        <StatCard label="تم الشحن" value={stats_.ordersByStatus.shipped} sub="في الطريق" />
      </div>

      <section aria-label="توزيع الطلبات حسب الحالة" className="mb-6 rounded-lg border border-hairline bg-canvas p-4 sm:p-5">
        <h3 className="mb-4 font-bold">توزيع الطلبات حسب الحالة</h3>
        <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {STATUS_FLOW.map(status => {
            const amount = stats_.ordersByStatus[status] ?? 0
            const ratio = stats_.totalOrders ? Math.min(amount / stats_.totalOrders, 1) : 0
            return (
              <li key={status}>
                <div className="mb-1 flex justify-between gap-2 text-sm"><StatusBadge status={status} /><bdi>{amount.toLocaleString('ar-EG')}</bdi></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: ratio }}
                    transition={panelTransition}
                    className="h-full origin-right rounded-full bg-brand-primary"
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Recent orders */}
      <div className="bg-canvas border border-hairline rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
          <h3 className="font-sans font-bold text-ink">أحدث الطلبات</h3>
        </div>
        <div className="divide-y divide-hairline">
          {!stats_.recentOrders?.length && <p className="p-5 text-sm text-ink-muted">لا توجد طلبات حديثة.</p>}
          {(stats_.recentOrders || []).slice(0, 5).map((order: any) => (
            <div key={order.id} className="flex items-center gap-4 px-5 py-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-sans font-bold text-brand-primary text-sm">{order.id}</span>
                  <span className="font-body text-sm text-ink">{order.customerName}</span>
                </div>
                <p className="font-body text-xs text-ink-muted line-clamp-1 mt-0.5">
                  {order.items.map((i: any) => i.name).join('، ')}
                </p>
              </div>
              <StatusBadge status={order.status} />
              <span className="font-sans font-bold text-sm text-ink shrink-0">
                {order.total.toLocaleString('ar-EG')} ج.م
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Products overview */}
      <div className="mt-6 bg-canvas border border-hairline rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
          <h3 className="font-sans font-bold text-ink">المنتجات المتوفرة</h3>
          <span className="font-body text-xs text-ink-muted">
            {products.filter((p: any) => p.stockStatus === 'in_stock').length} متوفر
          </span>
        </div>
        {productsLoading ? (
          <div className="py-8 text-center text-ink-muted">جاري تحميل المنتجات...</div>
        ) : products.length === 0 ? (
          <div className="py-8 text-center text-ink-muted">لا توجد منتجات</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {products.slice(0, 6).map((p: any) => (
              <div key={p.id} className="flex items-center gap-3 bg-surface-1 rounded-[16px] p-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-canvas shrink-0">
                  <Image
                    src={p.photos[0]}
                    alt={p.name}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-body text-xs font-semibold text-ink line-clamp-1">{p.name}</p>
                  <p className="font-sans font-bold text-xs text-brand-primary">
                    {p.price.toLocaleString('ar-EG')} ج.م
                  </p>
                </div>
                <span
                  className={cn(
                    'text-xs font-body px-2 py-0.5 rounded-full shrink-0',
                    p.stockStatus === 'in_stock'
                      ? 'bg-green-100 text-green-700'
                      : p.stockStatus === 'limited'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-600'
                  )}
                >
                  {p.stockStatus === 'in_stock' ? 'متوفر' : p.stockStatus === 'limited' ? 'محدود' : 'نفد'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<(typeof NAV_ITEMS)[number]['id']>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const reduceMotion = useReducedMotion()
  const currentPage = NAV_ITEMS.find(item => item.id === activeTab)!

  const handleLogout = async () => {
    try {
      await api.logout()
      localStorage.removeItem('admin_authenticated')
      onLogout()
    } catch (err) {
      clientLogger.error('Logout error:', err)
      localStorage.removeItem('admin_authenticated')
      onLogout()
    }
  }

  const sidebar = (compact: boolean, layoutId: string) => (
    <nav aria-label="أقسام الإدارة" className="flex h-full min-h-0 flex-col text-white">
      <div className={cn('flex shrink-0 items-center gap-3 border-b border-white/10 py-4', compact ? 'justify-center px-2' : 'px-4')}>
        <Image src="/alhussein-mark.png" alt="" width={38} height={38} className="size-9 shrink-0 rounded-md object-cover" />
        {!compact && <div className="min-w-0"><p className="truncate text-sm font-extrabold">الحسين للاب توب</p><p className="text-xs text-white/70">لوحة الإدارة</p></div>}
      </div>
      <LayoutGroup id={layoutId}>
        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={activeTab === id ? 'page' : undefined}
              aria-label={label}
              title={compact ? label : undefined}
              onClick={() => { setActiveTab(id); setSidebarOpen(false) }}
              className={cn('relative isolate flex min-h-10 w-full items-center gap-3 rounded-lg text-start text-sm font-bold hover:bg-white/10', compact ? 'justify-center px-2' : 'px-3', activeTab === id ? 'text-[#a4f0df]' : 'text-white/80')}
            >
                {activeTab === id && (
                <motion.span
                  aria-hidden="true"
                  layoutId={reduceMotion ? undefined : 'active'}
                  transition={panelTransition}
                  className="absolute inset-0 -z-10 rounded-lg border border-[#579789]/40 bg-[#24463e]"
                />
              )}
              <Icon size={17} className="shrink-0" aria-hidden="true" />
              {!compact && <span className="truncate">{label}</span>}
            </button>
          ))}
        </div>
      </LayoutGroup>
      <div className="shrink-0 space-y-1 border-t border-white/10 p-2.5">
        <Link href="/" aria-label="عرض المتجر" title={compact ? 'عرض المتجر' : undefined} className={cn('flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-white/80 hover:bg-white/10', compact && 'justify-center')}>
          <ExternalLink size={17} className="shrink-0" aria-hidden="true" />
          {!compact && 'عرض المتجر'}
        </Link>
        <button type="button" onClick={handleLogout} aria-label="تسجيل الخروج" title={compact ? 'تسجيل الخروج' : undefined} className={cn('flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/80 hover:bg-white/10', compact && 'justify-center')}>
          <LogOut size={17} className="shrink-0" aria-hidden="true" />
          {!compact && 'تسجيل الخروج'}
        </button>
      </div>
    </nav>
  )

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-1">
      <aside className={cn('hidden shrink-0 overflow-hidden bg-inverse-canvas transition-[width] duration-300 lg:block', collapsed ? 'w-[4.5rem]' : 'w-[14.5rem]')}>
        {sidebar(collapsed, 'desktop-admin')}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[4.25rem] shrink-0 items-center justify-between gap-2 border-b border-hairline bg-canvas px-2.5 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setCollapsed(value => !value)}
              aria-label={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
              aria-expanded={!collapsed}
              className="hidden size-10 shrink-0 place-items-center rounded-lg hover:bg-surface-1 lg:grid"
            >
              {collapsed ? <PanelRightOpen size={19} /> : <PanelRightClose size={19} />}
            </button>
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger aria-label="القائمة" className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-surface-1 lg:hidden">
                <Menu size={20} aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="right" dir="rtl" className="!z-[65] !w-[min(85vw,19rem)] gap-0 border-white/10 bg-inverse-canvas p-0 text-white [&_[data-slot=sheet-close]]:hover:bg-white/10">
                <SheetTitle className="sr-only">أقسام الإدارة</SheetTitle>
                {sidebar(false, 'mobile-admin')}
              </SheetContent>
            </Sheet>
            <div className="min-w-0">
              <p className="hidden text-[11px] font-bold text-ink-muted sm:block">لوحة الإدارة</p>
              <h1 className="font-sans text-sm font-extrabold leading-snug sm:text-lg">{currentPage.label}</h1>
            </div>
          </div>
          <DashboardTutorial key={currentPage.id} url={currentPage.tutorialUrl} pageTitle={currentPage.label} />
        </header>

        <main id="main-content" tabIndex={-1} className="admin-workspace min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 outline-none sm:px-6 lg:px-8">
          <motion.div
            key={activeTab}
            initial={reduceMotion ? false : { opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={panelTransition}
            className="mx-auto max-w-[100rem]"
          >
          {activeTab === 'dashboard' && <DashboardTab onNavigate={setActiveTab} />}
          {activeTab === 'hero' && <HeroSlidesTab />}
          {activeTab === 'categories' && <CategoriesTab />}
          {activeTab === 'payments' && <PaymentsTab />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'products' && <ProductsTab />}
          {activeTab === 'addons' && <AddonsTab />}
          {activeTab === 'accessories' && <AccessoriesTab />}
          {activeTab === 'inventory' && <InventoryTab />}
          {activeTab === 'shipping' && <ShippingTab />}
          {activeTab === 'pricelist' && <PricelistTab onGoToProducts={() => setActiveTab('products')} />}
          {activeTab === 'settings' && <SettingsTab />}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
