export default function PlaceSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading places">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white sm:flex-row"
        >
          <div className="h-44 w-full shrink-0 bg-slate-200 sm:h-40 sm:w-40" />
          <div className="flex flex-1 flex-col justify-between p-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-5 w-12 rounded bg-slate-200" />
              </div>
              <div className="h-3 w-full rounded bg-slate-200" />
              <div className="h-3 w-4/5 rounded bg-slate-200" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="h-5 w-20 rounded bg-slate-200" />
              <div className="flex gap-2">
                <div className="h-7 w-20 rounded-lg bg-slate-200" />
                <div className="h-7 w-20 rounded-lg bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
