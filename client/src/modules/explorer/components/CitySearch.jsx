import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CITIES } from '../data/mockPlaces';

export default function CitySearch({ selectedCity, onSelectCity }) {
  const [query, setQuery] = useState(selectedCity);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const listboxId = useId();
  const inputId = useId();

  useEffect(() => {
    setQuery(selectedCity);
  }, [selectedCity]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    // Show all cities when the input already matches the active city so users can easily switch.
    if (!trimmed || trimmed === selectedCity.toLowerCase()) {
      return CITIES;
    }
    return CITIES.filter(
      (city) =>
        city.name.toLowerCase().includes(trimmed) ||
        city.tagline.toLowerCase().includes(trimmed)
    );
  }, [query, selectedCity]);

  function handlePickCity(cityName) {
    setQuery(cityName);
    setIsOpen(false);
    setActiveIndex(-1);
    onSelectCity(cityName);
  }

  function handleKeyDown(event) {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      setActiveIndex(0);
      return;
    }

    if (!isOpen) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (suggestions.length ? (prev + 1) % suggestions.length : -1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length ? (prev - 1 + suggestions.length) % suggestions.length : -1
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = suggestions[activeIndex] || suggestions[0];
      if (chosen) {
        handlePickCity(chosen.name);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      setQuery(selectedCity);
    }
  }

  return (
    <div className="space-y-2.5">
      <div ref={containerRef} className="relative">
        <label htmlFor={inputId} className="sr-only">
          Search destination city
        </label>
        <div className="relative flex items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clipRule="evenodd"
            />
          </svg>
          <input
            id={inputId}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-activedescendant={
              activeIndex >= 0 && suggestions[activeIndex]
                ? `${listboxId}-option-${suggestions[activeIndex].name}`
                : undefined
            }
            value={query}
            placeholder="Search city (Chennai, Pondicherry, Ooty, Kodaikanal)..."
            onFocus={() => setIsOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsOpen(true);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear city search"
              onClick={() => {
                setQuery('');
                setIsOpen(true);
                setActiveIndex(0);
              }}
              className="absolute right-2.5 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          )}
        </div>

        {isOpen && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="City suggestions"
            className="absolute z-30 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
          >
            {suggestions.length === 0 ? (
              <li className="px-3.5 py-2.5 text-sm text-slate-500">
                No matching destination. Try Chennai, Pondicherry, Ooty, or Kodaikanal.
              </li>
            ) : (
              suggestions.map((city, idx) => {
                const isSelected = city.name === selectedCity;
                const isActive = idx === activeIndex;

                return (
                  <li
                    key={city.name}
                    id={`${listboxId}-option-${city.name}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handlePickCity(city.name);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex cursor-pointer items-center justify-between px-3.5 py-2 text-sm transition-colors ${
                      isActive ? 'bg-indigo-50 text-indigo-900' : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-medium">{city.name}</p>
                      <p className="text-xs text-slate-500">{city.tagline}</p>
                    </div>
                    {isSelected && (
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                        Selected
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick-select cities">
        {CITIES.map((city) => {
          const active = city.name === selectedCity;
          return (
            <button
              key={city.name}
              type="button"
              onClick={() => handlePickCity(city.name)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
