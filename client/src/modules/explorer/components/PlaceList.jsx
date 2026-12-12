import { useEffect, useRef } from 'react';
import PlaceCard from './PlaceCard';
import PlaceSkeleton from './PlaceSkeleton';

export default function PlaceList({
  places,
  loading,
  error,
  onRetry,
  onResetFilters,
  hoveredPlaceId,
  selectedPlaceId,
  onHoverPlace,
  onSelectPlace,
  onAddToTrip,
  onBook,
  onToggleSaved,
  savedPlaces = [],
  emptyMessage,
}) {
  const cardRefs = useRef(new Map());

  useEffect(() => {
    if (!selectedPlaceId) return;
    const node = cardRefs.current.get(selectedPlaceId);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedPlaceId]);

  if (loading) {
    return <PlaceSkeleton count={4} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center"
      >
        <p className="text-sm font-semibold text-rose-900">Something went wrong</p>
        <p className="mt-1 max-w-md text-xs text-rose-700 sm:text-sm">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1"
        >
          Retry
        </button>
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-sm font-semibold text-slate-800">
          {emptyMessage ? 'Your shortlist is empty' : 'No places match your filters'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {emptyMessage || 'Choose another category or widen your budget range.'}
        </p>
        {onResetFilters && !emptyMessage && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {places.map((place) => (
        <PlaceCard
          key={place.id}
          ref={(el) => {
            if (el) {
              cardRefs.current.set(place.id, el);
            } else {
              cardRefs.current.delete(place.id);
            }
          }}
          place={place}
          isHovered={hoveredPlaceId === place.id}
          isSelected={selectedPlaceId === place.id}
          onHoverStart={(id) => onHoverPlace?.(id)}
          onHoverEnd={() => onHoverPlace?.(null)}
          onSelect={(id) => onSelectPlace?.(id)}
          onAddToTrip={onAddToTrip}
          onBook={onBook}
          onToggleSaved={onToggleSaved}
          isSaved={savedPlaces.some((saved) => saved.id === place.id)}
        />
      ))}
    </div>
  );
}
