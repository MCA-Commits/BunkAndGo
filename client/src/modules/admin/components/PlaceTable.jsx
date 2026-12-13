import { CATEGORY_STYLE } from '../../explorer/utils/leafletIcon';

export default function PlaceTable({
  places,
  loading,
  error,
  onRetry,
  onEdit,
  onToggleAvailability,
  onDelete,
  busyId,
}) {
  if (loading) {
    return (
      <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-14 animate-pulse rounded-xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center"
      >
        <p className="text-sm font-semibold text-rose-900">Could not load places</p>
        <p className="mt-1 text-xs text-rose-700">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-sm font-semibold text-slate-800">No matching places</p>
        <p className="mt-1 text-xs text-slate-500">
          Try clearing filters or add a new destination place.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Place</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Cost / Person</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {places.map((place) => {
              const catMeta = CATEGORY_STYLE[place.category] || CATEGORY_STYLE.SPOT;
              const isBusy = busyId === place.id;

              return (
                <tr key={place.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {place.imageUrl ? (
                        <img
                          src={place.imageUrl}
                          alt={place.name}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover bg-slate-100"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-semibold text-slate-400">
                          {catMeta.label}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{place.name}</p>
                        <p className="max-w-xs truncate text-xs text-slate-500">
                          ★ {place.rating.toFixed(1)} · {place.description || 'No description'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                    {place.city}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${catMeta.dotClass}`} />
                      {catMeta.label}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                    {place.costPerPerson === 0 ? 'Free' : `₹${place.costPerPerson}`}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onToggleAvailability(place)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        place.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          place.isAvailable ? 'bg-emerald-600' : 'bg-amber-600'
                        }`}
                      />
                      {place.isAvailable ? 'Active' : 'Paused'}
                    </button>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onEdit(place)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onDelete(place)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
