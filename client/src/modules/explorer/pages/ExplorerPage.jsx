import { useState } from 'react';
import CategoryTabs from '../components/CategoryTabs';
import CitySearch from '../components/CitySearch';
import CostFilter from '../components/CostFilter';
import MapView from '../components/MapView';
import PlaceList from '../components/PlaceList';
import { CITIES, DEFAULT_CITY, MOCK_PLACES } from '../data/mockPlaces';
import { usePlaces } from '../hooks/usePlaces';

export default function ExplorerPage({ onAddToTrip, onBook }) {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [category, setCategory] = useState('ALL');
  const [minCost, setMinCost] = useState('');
  const [maxCost, setMaxCost] = useState('');
  const [hoveredPlaceId, setHoveredPlaceId] = useState(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [mobileView, setMobileView] = useState('list');

  const [sort, setSort] = useState('recommended');
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [showSaved, setShowSaved] = useState(false);

  const { places, loading, error, refetch } = usePlaces({
    city,
    category,
    minCost,
    maxCost,
  });

  function handleCityChange(nextCity) {
    setCity(nextCity);
    setShowSaved(false);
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

  function handleLocate(placeId) {
    setSelectedPlaceId(placeId);
    setMobileView('map');
  }

  const activeCity = CITIES.find((destination) => destination.name === city);
  const heroImage = MOCK_PLACES.find((place) => place.city === city)?.imageUrl;
  const visiblePlaces = showSaved ? savedPlaces.filter((place) => place.city === city) : places;
  const orderedPlaces = [...visiblePlaces];
  if (sort === 'price') orderedPlaces.sort((a, b) => a.costPerPerson - b.costPerPerson);
  if (sort === 'rating') orderedPlaces.sort((a, b) => b.rating - a.rating);
  const isLoading = loading && !showSaved;
  const citySavedCount = savedPlaces.filter((place) => place.city === city).length;

  function toggleSaved(place) {
    setSavedPlaces((current) => current.some((item) => item.id === place.id)
      ? current.filter((item) => item.id !== place.id)
      : [...current, place]);
  }

  return (
    <section className="min-h-screen bg-[#f4f7f3] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex justify-end py-4">
          <button
            type="button"
            aria-pressed={showSaved}
            onClick={() => { setShowSaved(!showSaved); setSelectedPlaceId(null); }}
            className={showSaved
              ? 'rounded-full bg-emerald-900 px-4 py-2 text-sm font-semibold text-white'
              : 'rounded-full border border-emerald-900/20 bg-white px-4 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-50'}
          >
            {showSaved ? 'Browse places' : `Saved places (${citySavedCount})`}
          </button>
        </div>

        <header className="overflow-hidden rounded-[2rem] bg-emerald-950 shadow-lg">
          <div
            className="bg-cover bg-center px-6 py-12 text-white sm:px-12 sm:py-16"
            style={{ backgroundImage: `linear-gradient(90deg, rgba(4, 47, 36, .96), rgba(4, 47, 36, .68)), url("${heroImage}")` }}
          >
            <h1 className="max-w-xl text-4xl font-black tracking-tight sm:text-6xl">Explore {city}</h1>
            <p className="mt-3 max-w-lg text-base text-emerald-50 sm:text-lg">{activeCity?.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Destinations">
              {CITIES.map((destination) => (
                <button
                  key={destination.name}
                  type="button"
                  aria-pressed={city === destination.name}
                  onClick={() => handleCityChange(destination.name)}
                  className={city === destination.name
                    ? 'rounded-full bg-lime-200 px-4 py-2 text-sm font-bold text-emerald-950'
                    : 'rounded-full border border-white/50 bg-black/20 px-4 py-2 text-sm font-semibold hover:bg-white/20'}
                >
                  {destination.name}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="mt-5 space-y-4 rounded-3xl border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
          {!showSaved && (
            <>
              <CitySearch selectedCity={city} onSelectCity={handleCityChange} />
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 lg:flex-row lg:items-center lg:justify-between">
                <CategoryTabs activeCategory={category} onChange={handleCategoryChange} />
                <CostFilter minCost={minCost} maxCost={maxCost} onCostChange={handleCostChange} />
              </div>
            </>
          )}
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
              List ({orderedPlaces.length})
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
        </div>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-emerald-950">
              {showSaved ? 'Saved places' : 'Find your next stop'}
            </h2>
            <p className="mt-1 text-sm text-slate-600" aria-live="polite">
              {isLoading ? `Searching in ${city}…` : `${orderedPlaces.length} found in ${city}`}
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            Sort by
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2">
              <option value="recommended">Recommended</option>
              <option value="price">Lowest cost</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start">
          <div
            className={`${
              mobileView === 'list' ? 'block' : 'hidden'
            } md:col-span-6 md:block lg:col-span-7`}
          >
            <PlaceList
              places={orderedPlaces}
              loading={isLoading}
              error={showSaved ? null : error}
              onRetry={refetch}
              onResetFilters={handleResetFilters}
              hoveredPlaceId={hoveredPlaceId}
              selectedPlaceId={selectedPlaceId}
              onHoverPlace={setHoveredPlaceId}
              onSelectPlace={handleLocate}
              onAddToTrip={onAddToTrip}
              onBook={onBook}
              onToggleSaved={toggleSaved}
              savedPlaces={savedPlaces}
              emptyMessage={showSaved ? 'Save places from the Explorer to find them here.' : undefined}
            />
          </div>

          <div
            className={`${
              mobileView === 'map' ? 'block' : 'hidden'
            } md:sticky md:top-4 md:col-span-6 md:block md:h-[calc(100vh-220px)] md:min-h-[480px] lg:col-span-5`}
          >
            <MapView
              selectedCity={city}
              places={orderedPlaces}
              loading={isLoading}
              isVisible={mobileView === 'map'}
              hoveredPlaceId={hoveredPlaceId}
              selectedPlaceId={selectedPlaceId}
              onSelectPlace={setSelectedPlaceId}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
