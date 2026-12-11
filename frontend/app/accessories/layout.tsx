import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'الإكسسوارات والملحقات | الحسين للاب توب',
  description: 'تصفح شنط اللابتوب والشواحن والبطاريات والشاشات وملحقات الكمبيوتر المتوفرة لدى الحسين للاب توب.',
}

export default function AccessoriesLayout({ children }: { children: React.ReactNode }) {
  return children
}
