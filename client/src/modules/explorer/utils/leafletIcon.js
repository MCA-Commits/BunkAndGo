import L from 'leaflet';

export const CATEGORY_STYLE = {
  SPOT: {
    label: 'Spot',
    color: '#2563eb',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-600',
  },
  RESTAURANT: {
    label: 'Food',
    color: '#ea580c',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-600',
  },
  STAY: {
    label: 'Stay',
    color: '#16a34a',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
  TRANSPORT: {
    label: 'Transport',
    color: '#7c3aed',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    dotClass: 'bg-violet-600',
  },
};

const iconCache = new Map();

function buildPinDataUri(fillColor, isHighlighted) {
  const strokeColor = isHighlighted ? '#0f172a' : '#ffffff';
  const strokeWidth = isHighlighted ? 2.5 : 2;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="32" height="42">
      <path d="M16 1C8.27 1 2 7.27 2 15c0 9.6 11.78 23.43 13.15 24.99a1.15 1.15 0 0 0 1.7 0C18.22 38.43 30 24.6 30 15 30 7.27 23.73 1 16 1z"
        fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
      <circle cx="16" cy="15" r="5.5" fill="#ffffff" />
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Returns a cached custom L.icon per category and highlight state.
 * Using inline SVG data URIs avoids Vite's broken default Leaflet PNG asset paths.
 */
export function getCategoryIcon(category, isHighlighted = false) {
  const normalizedCategory = CATEGORY_STYLE[category] ? category : 'SPOT';
  const cacheKey = `${normalizedCategory}:${isHighlighted ? 'active' : 'normal'}`;

  if (iconCache.has(cacheKey)) {
    return iconCache.get(cacheKey);
  }

  const { color } = CATEGORY_STYLE[normalizedCategory];
  const width = isHighlighted ? 36 : 28;
  const height = isHighlighted ? 47 : 37;

  const icon = L.icon({
    iconUrl: buildPinDataUri(color, isHighlighted),
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -height + 4],
  });

  iconCache.set(cacheKey, icon);
  return icon;
}

// Override Leaflet's global default icon so any fallback marker still renders in Vite builds.
L.Marker.prototype.options.icon = getCategoryIcon('SPOT', false);
