import StoreLayout from '@/components/store-layout'
import CheckoutClient from './checkout-client'

export const metadata = {
  title: 'إتمام الطلب | الحسين للاب توب',
  robots: { index: false, follow: true },
}

export default function CheckoutPage() {
  return (
    <StoreLayout>
      <CheckoutClient />
    </StoreLayout>
  )
}
