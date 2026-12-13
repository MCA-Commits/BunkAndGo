import { getCities, getPlaces } from '../../data/store.js';
import { SEED_PLACES } from '../../data/seedData.js';
import { DESTINATIONS } from './data/seedDestinations.js';
import { allocateBudget } from './services/budgetEngine.service.js';

const SEEDED_LEGACY_PLACE_IDS = new Set(SEED_PLACES.map((place) => place.id));
const LEGACY_CATEGORIES = {
  SPOT: 'SIGHTSEEING',
  RESTAURANT: 'FOOD',
};
const VALID_CATEGORIES = new Set([
  'ALL',
  'SPOT',
  'SIGHTSEEING',
  'ADVENTURE',
  'RESTAURANT',
  'FOOD',
  'STAY',
  'TRANSPORT',
]);

function canonicalCategory(category) {
  const normalized = String(category || '').trim().toUpperCase();
  return LEGACY_CATEGORIES[normalized] || normalized;
}

function explorerCategory(category) {
  const normalized = String(category || '').trim().toUpperCase();
  if (normalized === 'FOOD' || normalized === 'RESTAURANT') return 'RESTAURANT';
  if (normalized === 'STAY' || normalized === 'TRANSPORT') return normalized;
  return 'SPOT';
}

function cityKey(value) {
  return String(value || '').trim().toLocaleLowerCase();
}

export function getDestinations() {
  const destinations = DESTINATIONS.map((destination) => ({ ...destination }));
  const knownNames = new Set(destinations.map((destination) => cityKey(destination.name)));

  for (const city of getCities()) {
    if (knownNames.has(cityKey(city.name))) continue;
    const cityPlaces = getPlaces().filter((place) => cityKey(place.city) === cityKey(city.name));
    destinations.push({
      name: city.name,
      state: 'Tamil Nadu',
      tagline: city.tagline || 'Student getaway destination',
      heroImage: cityPlaces[0]?.imageUrl || '',
      bestSeason: null,
      idealDays: 2,
      minBudgetPerHead: 0,
      coordinates: [city.latitude || 0, city.longitude || 0],
      places: cityPlaces.map((place) => ({
        ...place,
        category: canonicalCategory(place.category),
      })),
    });
  }

  return destinations;
}

function getDestination(cityName) {
  const key = cityKey(cityName);
  return getDestinations().find((destination) => cityKey(destination.name) === key) || null;
}

export function getPublicPlaces(destination) {
  const storedPlaces = getPlaces();
  const fallbackPlaces = destination.places.map((fallbackPlace) => {
    const storedMatch = storedPlaces.find((storedPlace) =>
      cityKey(storedPlace.city) === cityKey(destination.name) &&
      cityKey(storedPlace.name) === cityKey(fallbackPlace.name)
    );
    return {
      ...fallbackPlace,
      ...(storedMatch || {}),
      id: storedMatch?.id || fallbackPlace.id,
      city: destination.name,
      category: canonicalCategory(storedMatch?.category || fallbackPlace.category),
      isCheapAndBest: fallbackPlace.isCheapAndBest,
      studentDiscountPct: fallbackPlace.studentDiscountPct,
      tags: fallbackPlace.tags,
      timeSlot: fallbackPlace.timeSlot,
      durationHours: fallbackPlace.durationHours,
      latitude: storedMatch?.latitude ?? fallbackPlace.latitude ?? destination.coordinates?.[0] ?? 0,
      longitude: storedMatch?.longitude ?? fallbackPlace.longitude ?? destination.coordinates?.[1] ?? 0,
      isAvailable: storedMatch?.isAvailable ?? true,
    };
  });
  const fallbackNames = new Set(fallbackPlaces.map((place) => cityKey(place.name)));
  const additionalPlaces = storedPlaces
    .filter((place) =>
      cityKey(place.city) === cityKey(destination.name) &&
      !SEEDED_LEGACY_PLACE_IDS.has(place.id) &&
      !fallbackNames.has(cityKey(place.name))
    )
    .map((place) => ({
      ...place,
      category: canonicalCategory(place.category),
      city: destination.name,
      isCheapAndBest: Boolean(place.isCheapAndBest),
      studentDiscountPct: Number(place.studentDiscountPct) || 0,
      tags: Array.isArray(place.tags) ? place.tags : [],
      latitude: Number(place.latitude) || destination.coordinates?.[0] || 0,
      longitude: Number(place.longitude) || destination.coordinates?.[1] || 0,
    }));

  return [...fallbackPlaces, ...additionalPlaces]
    .filter((place) => place.isAvailable !== false)
    .map((place) => ({
      ...place,
      budgetCategory: canonicalCategory(place.category),
      category: explorerCategory(place.category),
    }));
}

function parseNonNegativeNumber(value, field, { required = false, integer = true } = {}) {
  if (value === undefined || value === null || value === '') {
    return required ? { error: `${field} is required.` } : { value: null };
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || (integer && !Number.isSafeInteger(parsed))) {
    return { error: `${field} must be a non-negative ${integer ? 'whole number' : 'number'}.` };
  }
  return { value: parsed };
}

function parsePlanInput(values) {
  const parsed = {};
  for (const [field, value] of Object.entries({
    totalBudget: values.totalBudget,
    squadSize: values.squadSize,
    days: values.days,
  })) {
    const result = parseNonNegativeNumber(value, field, { required: true });
    if (result.error) return { error: result.error };
    parsed[field] = result.value;
  }
  if (parsed.squadSize < 1) return { error: 'squadSize must be at least 1.' };
  if (parsed.days < 1 || parsed.days > 14) return { error: 'days must be between 1 and 14.' };
  return { value: parsed };
}

export function listDestinations(_req, res) {
  const destinations = getDestinations().map((destination) => {
    const places = getPublicPlaces(destination);
    const spotCount = places.filter((place) =>
      ['SIGHTSEEING', 'ADVENTURE'].includes(place.budgetCategory)
    ).length;
    return {
      id: destination.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: destination.name,
      state: destination.state,
      tagline: destination.tagline,
      heroImage: destination.heroImage,
      bestSeason: destination.bestSeason,
      idealDays: destination.idealDays,
      minBudgetPerHead: destination.minBudgetPerHead,
      startingBudgetPerHead: destination.minBudgetPerHead,
      placeCount: places.length,
      spotCount,
    };
  });

  return res.status(200).json({ destinations });
}

export function listCityPlaces(req, res) {
  const destination = getDestination(req.params.city);
  if (!destination) return res.status(404).json({ message: 'Destination not found.' });

  const { category, cheapAndBest, sort } = req.query;
  const parsedMin = parseNonNegativeNumber(req.query.minCost, 'minCost');
  const parsedMax = parseNonNegativeNumber(req.query.maxCost, 'maxCost');
  if (parsedMin.error) return res.status(400).json({ message: parsedMin.error });
  if (parsedMax.error) return res.status(400).json({ message: parsedMax.error });

  const requestedCategory = String(category || 'ALL').trim().toUpperCase();
  if (!VALID_CATEGORIES.has(requestedCategory)) {
    return res.status(400).json({ message: 'Unsupported place category.' });
  }
  if (cheapAndBest !== undefined && !['true', 'false'].includes(String(cheapAndBest).toLowerCase())) {
    return res.status(400).json({ message: 'cheapAndBest must be true or false.' });
  }
  const requestedSort = String(sort || '').trim().toLowerCase();
  if (requestedSort && !['budget', 'rating', 'price'].includes(requestedSort)) {
    return res.status(400).json({ message: 'sort must be budget or rating.' });
  }

  const normalizedCategory = canonicalCategory(requestedCategory);
  let places = getPublicPlaces(destination).filter((place) => {
    if (requestedCategory !== 'ALL') {
      if (requestedCategory === 'SPOT') {
        if (!['SIGHTSEEING', 'ADVENTURE'].includes(place.budgetCategory)) return false;
      } else if (place.budgetCategory !== normalizedCategory) {
        return false;
      }
    }
    if (parsedMin.value !== null && place.costPerPerson < parsedMin.value) return false;
    if (parsedMax.value !== null && place.costPerPerson > parsedMax.value) return false;
    if (cheapAndBest === 'true' && !place.isCheapAndBest) return false;
    if (cheapAndBest === 'false' && place.isCheapAndBest) return false;
    return true;
  });

  if (requestedSort === 'budget' || requestedSort === 'price') {
    places = places.sort((left, right) => left.costPerPerson - right.costPerPerson);
  } else if (requestedSort === 'rating') {
    places = places.sort((left, right) => right.rating - left.rating);
  }

  return res.status(200).json({
    destination: {
      name: destination.name,
      state: destination.state,
      tagline: destination.tagline,
    },
    places,
  });
}

function sendBudgetPlan(destinationName, values, res) {
  const destination = getDestination(destinationName);
  if (!destination) return res.status(404).json({ message: 'Destination not found.' });

  const parsed = parsePlanInput(values);
  if (parsed.error) return res.status(400).json({ message: parsed.error });

  const plan = allocateBudget({
    destination: {
      ...destination,
      places: getPublicPlaces(destination).map((place) => ({
        ...place,
        category: place.budgetCategory,
      })),
    },
    ...parsed.value,
  });
  return res.status(200).json(plan);
}

export function allocateDestinationBudget(req, res) {
  const destinationInput = req.body?.destination;
  const destination = typeof destinationInput === 'string'
    ? destinationInput
    : destinationInput?.name ?? req.body?.city;
  if (typeof destination !== 'string' || !destination.trim()) {
    return res.status(400).json({ message: 'destination is required.' });
  }
  return sendBudgetPlan(destination, {
    totalBudget: req.body.totalBudget,
    squadSize: req.body.squadSize,
    days: req.body.days,
  }, res);
}

export function getDestinationPlan(req, res) {
  return sendBudgetPlan(req.params.city, {
    totalBudget: req.query.budget,
    squadSize: req.query.squad,
    days: req.query.days,
  }, res);
}
