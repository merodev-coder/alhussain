import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'اللابتوبات المستوردة | الحسين للاب توب',
  description: 'تصفح أجهزة اللابتوب للأعمال والجرافيك حسب المعالج والرام والتخزين والسعر.',
}

export default function LaptopsLayout({ children }: { children: React.ReactNode }) {
  return children
}
