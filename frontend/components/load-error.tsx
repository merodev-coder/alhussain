import { CircleAlert, RotateCw } from 'lucide-react'

export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="grid justify-items-start gap-3 rounded-xl border border-hairline bg-surface-1 p-4 sm:p-6">
      <p role="alert" className="flex items-start gap-2 text-sm font-bold text-ink">
        <CircleAlert size={19} className="shrink-0 text-destructive" aria-hidden="true" /> {message}
      </p>
      <button type="button" onClick={onRetry} className="action-link">
        <RotateCw size={15} aria-hidden="true" /> إعادة المحاولة
      </button>
    </div>
  )
}
