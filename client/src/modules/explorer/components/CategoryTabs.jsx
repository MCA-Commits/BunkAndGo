import { useRef } from 'react';
import { CATEGORIES } from '../data/mockPlaces';

export default function CategoryTabs({ activeCategory, onChange }) {
  const tabRefs = useRef([]);

  function handleKeyDown(event, index) {
    let nextIndex = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % CATEGORIES.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + CATEGORIES.length) % CATEGORIES.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = CATEGORIES.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = CATEGORIES[nextIndex];
      onChange(targetTab.value);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Filter places by category"
      className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1"
    >
      {CATEGORIES.map((category, index) => {
        const isSelected = activeCategory === category.value;

        return (
          <button
            key={category.value}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(category.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm ${
              isSelected
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
