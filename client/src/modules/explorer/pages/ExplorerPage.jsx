import { useState } from 'react';
import CategoryTabs from '../components/CategoryTabs';
import CitySearch from '../components/CitySearch';
import CostFilter from '../components/CostFilter';
import MapView from '../components/MapView';
import PlaceList from '../components/PlaceList';
import { DEFAULT_CITY } from '../data/mockPlaces';
import { usePlaces } from '../hooks/usePlaces';

export default function ExplorerPage({ onAddToTrip, onBook }) {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [category, setCategory] = useState('ALL');
  const [minCost, setMinCost] = useState('');
  const [maxCost, setMaxCost] = useState('');
  const [hoveredPlaceId, setHoveredPlaceId] = useState(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [mobileView, setMobileView] = useState('list');

  const { places, loading, error, refetch } = usePlaces({
    city,
    category,
    minCost,
    maxCost,
  });

  function handleCityChange(nextCity) {
    setCity(nextCity);
    setSelectedPlaceId(null);
    setHoveredPlaceId(null);
  }

  function handleCategoryChange(nextCategory) {
    setCategory(nextCategory);
    setSelectedPlaceId(null);
  }

  function handleCostChange({ minCost: nextMin, maxCost: nextMax }) {
    setMinCost(nextMin);
    setMaxCost(nextMax);
    setSelectedPlaceId(null);
  }

  function handleResetFilters() {
    setCategory('ALL');
    setMinCost('');
    setMaxCost('');
    setSelectedPlaceId(null);
  }

  const placeNoun = places.length === 1 ? 'place' : 'places';

  return (
    <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      <header className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Explore Destinations
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Find student-friendly spots, budget eats, hostels, and local rides.
            </p>
          </div>

          <p className="text-sm font-semibold text-slate-700" aria-live="polite">
            {loading ? `Searching in ${city}...` : `${places.length} ${placeNoun} in ${city}`}
          </p>
        </div>

        <CitySearch selectedCity={city} onSelectCity={handleCityChange} />

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <CategoryTabs activeCategory={category} onChange={handleCategoryChange} />
          <CostFilter
            minCost={minCost}
            maxCost={maxCost}
            onCostChange={handleCostChange}
          />
        </div>

        <div
          className="flex rounded-xl bg-slate-100 p-1 md:hidden"
          role="group"
          aria-label="Toggle between list and map view"
        >
          <button
            type="button"
            aria-pressed={mobileView === 'list'}
            onClick={() => setMobileView('list')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mobileView === 'list'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            List ({places.length})
          </button>
          <button
            type="button"
            aria-pressed={mobileView === 'map'}
            onClick={() => setMobileView('map')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mobileView === 'map'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Map
          </button>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start">
        <div
          className={`${
            mobileView === 'list' ? 'block' : 'hidden'
          } md:col-span-6 md:block lg:col-span-7`}
        >
          <PlaceList
            places={places}
            loading={loading}
            error={error}
            onRetry={refetch}
            onResetFilters={handleResetFilters}
            hoveredPlaceId={hoveredPlaceId}
            selectedPlaceId={selectedPlaceId}
            onHoverPlace={setHoveredPlaceId}
            onSelectPlace={setSelectedPlaceId}
            onAddToTrip={onAddToTrip}
            onBook={onBook}
          />
        </div>

        <div
          className={`${
            mobileView === 'map' ? 'block' : 'hidden'
          } md:sticky md:top-4 md:col-span-6 md:block md:h-[calc(100vh-220px)] md:min-h-[480px] lg:col-span-5`}
        >
          <MapView
            selectedCity={city}
            places={places}
            loading={loading}
            isVisible={mobileView === 'map'}
            hoveredPlaceId={hoveredPlaceId}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
          />
        </div>
      </div>
    </section>
  );
}
