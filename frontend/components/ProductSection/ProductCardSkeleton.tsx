export default function ProductCardSkeleton() {
  return (
    <div className="store-panel h-full min-w-0 overflow-hidden" aria-hidden="true">
      <div className="store-skeleton aspect-[4/3]" />
      <div className="grid gap-3 p-3 sm:p-5">
        <div className="store-skeleton h-5 w-4/5 rounded" />
        <div className="store-skeleton h-4 w-3/5 rounded" />
        <div className="mt-3 flex flex-wrap justify-between gap-2">
          <div className="store-skeleton h-9 w-20 rounded-lg" />
          <div className="store-skeleton h-10 w-14 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
