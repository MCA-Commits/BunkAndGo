import { forwardRef, useState } from 'react';
import { CATEGORY_STYLE } from '../utils/leafletIcon';

const PlaceCard = forwardRef(function PlaceCard(
  {
    place,
    isHovered,
    isSelected,
    onHoverStart,
    onHoverEnd,
    onSelect,
    onAddToTrip,
    onBook,
    onToggleSaved,
    isSaved,
  },
  ref
) {
  const [imgFailed, setImgFailed] = useState(false);
  const categoryMeta = CATEGORY_STYLE[place.category] || CATEGORY_STYLE.SPOT;
  const priceLabel = place.costPerPerson === 0 ? 'Free' : `₹${place.costPerPerson}`;
  const isHighlighted = isHovered || isSelected;

  return (
    <article
      ref={ref}
      onMouseEnter={() => onHoverStart?.(place.id)}
      onMouseLeave={() => onHoverEnd?.()}
      onClick={() => onSelect?.(place.id)}

      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition-all sm:flex-row ${
        isSelected
          ? 'border-emerald-700 ring-2 ring-emerald-500/30 shadow-md'
          : isHighlighted
          ? 'border-emerald-300 shadow-md'
          : 'border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md'
      }`}
    >
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:w-44">
        {!imgFailed && place.imageUrl ? (
          <img
            src={place.imageUrl}
            alt={place.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-100 text-xs font-medium text-slate-400">
            {categoryMeta.label}
          </div>
        )}
        <span
          className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${categoryMeta.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${categoryMeta.dotClass}`} aria-hidden="true" />
          {categoryMeta.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold leading-snug text-emerald-950">
              {place.name}
            </h3>
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700"
              aria-label={`Rated ${place.rating.toFixed(1)} out of 5`}
            >
              <span aria-hidden="true">★</span>
              {place.rating.toFixed(1)}
            </span>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {place.description}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div>
            <span className="text-base font-bold text-slate-900">{priceLabel}</span>
            {place.costPerPerson > 0 && (
              <span className="ml-1 text-xs text-slate-500">/ person</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); onSelect?.(place.id); }}
              aria-pressed={isSelected}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Locate
            </button>
            {onToggleSaved && (
              <button
                type="button"
                aria-pressed={isSaved}
                aria-label={`${isSaved ? 'Remove' : 'Save'} ${place.name}${isSaved ? ' from saved places' : ''}`}
                onClick={(event) => { event.stopPropagation(); onToggleSaved(place); }}
                className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                {isSaved ? '♥ Saved' : '♡ Save'}
              </button>
            )}
            {onAddToTrip && <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onAddToTrip?.(place);
              }}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Add to Trip
            </button>}
            {onBook && <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onBook?.(place);
              }}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
            >
              Book Now
            </button>}
          </div>
        </div>
      </div>
    </article>
  );
});

export default PlaceCard;
