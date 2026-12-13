import {
  addPlace,
  deletePlaceById,
  getCities,
  getPlaces,
  updatePlaceById,
} from '../../data/store.js';

const VALID_CATEGORIES = new Set(['SPOT', 'RESTAURANT', 'STAY', 'TRANSPORT']);

function validatePlacePayload(payload = {}, { isPartial = false } = {}) {
  const errors = [];
  const clean = {};

  if (!isPartial || payload.name !== undefined) {
    const name = String(payload.name || '').trim();
    if (name.length < 2) errors.push('Place name must be at least 2 characters.');
    clean.name = name;
  }

  if (!isPartial || payload.city !== undefined) {
    const city = String(payload.city || '').trim();
    if (city.length < 2) errors.push('City is required.');
    clean.city = city;
  }

  if (!isPartial || payload.category !== undefined) {
    const category = String(payload.category || '').trim().toUpperCase();
    if (!VALID_CATEGORIES.has(category)) {
      errors.push('Category must be one of SPOT, RESTAURANT, STAY, or TRANSPORT.');
    }
    clean.category = category;
  }

  if (!isPartial || payload.latitude !== undefined) {
    const latitude = Number(payload.latitude);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      errors.push('Latitude must be a valid coordinate between -90 and 90.');
    }
    clean.latitude = latitude;
  }

  if (!isPartial || payload.longitude !== undefined) {
    const longitude = Number(payload.longitude);
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      errors.push('Longitude must be a valid coordinate between -180 and 180.');
    }
    clean.longitude = longitude;
  }

  if (!isPartial || payload.costPerPerson !== undefined) {
    const costPerPerson = Number(payload.costPerPerson ?? 0);
    if (!Number.isFinite(costPerPerson) || costPerPerson < 0) {
      errors.push('Cost per person must be 0 or greater.');
    }
    clean.costPerPerson = costPerPerson;
  }

  if (payload.rating !== undefined) {
    const rating = Number(payload.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      errors.push('Rating must be between 0 and 5.');
    }
    clean.rating = rating;
  } else if (!isPartial) {
    clean.rating = 4.5;
  }

  if (payload.imageUrl !== undefined) {
    clean.imageUrl = String(payload.imageUrl || '').trim();
  } else if (!isPartial) {
    clean.imageUrl = '';
  }

  if (payload.description !== undefined) {
    clean.description = String(payload.description || '').trim();
  } else if (!isPartial) {
    clean.description = '';
  }

  if (payload.isAvailable !== undefined) {
    clean.isAvailable = Boolean(payload.isAvailable);
  } else if (!isPartial) {
    clean.isAvailable = true;
  }

  return { isValid: errors.length === 0, errors, data: clean };
}

export function listDestinations(_req, res) {
  const cities = getCities();
  const places = getPlaces();

  const destinations = cities.map((city) => {
    const cityPlaces = places.filter(
      (p) => p.city.toLowerCase() === city.name.toLowerCase() && p.isAvailable !== false
    );
    return {
      ...city,
      placeCount: cityPlaces.length,
    };
  });

  return res.status(200).json({ destinations });
}

export function listCityPlaces(req, res) {
  const cityParam = decodeURIComponent(String(req.params.city || '')).trim().toLowerCase();
  const { category, minCost, maxCost } = req.query;

  const targetCategory = category ? String(category).toUpperCase() : 'ALL';
  const parsedMin = minCost !== undefined && minCost !== '' ? Number(minCost) : null;
  const parsedMax = maxCost !== undefined && maxCost !== '' ? Number(maxCost) : null;

  const filtered = getPlaces().filter((place) => {
    if (place.isAvailable === false) return false;
    if (cityParam && place.city.toLowerCase() !== cityParam) return false;
    if (targetCategory !== 'ALL' && place.category.toUpperCase() !== targetCategory) {
      return false;
    }
    if (parsedMin !== null && !Number.isNaN(parsedMin) && place.costPerPerson < parsedMin) {
      return false;
    }
    if (parsedMax !== null && !Number.isNaN(parsedMax) && place.costPerPerson > parsedMax) {
      return false;
    }
    return true;
  });

  return res.status(200).json({ places: filtered });
}

export function adminListPlaces(req, res) {
  const { city, category, search, availability } = req.query;
  const allPlaces = getPlaces();

  const filtered = allPlaces.filter((place) => {
    if (city && city !== 'ALL' && place.city.toLowerCase() !== String(city).toLowerCase()) {
      return false;
    }
    if (
      category &&
      category !== 'ALL' &&
      place.category.toUpperCase() !== String(category).toUpperCase()
    ) {
      return false;
    }
    if (availability === 'available' && place.isAvailable === false) return false;
    if (availability === 'unavailable' && place.isAvailable !== false) return false;

    if (search) {
      const q = String(search).trim().toLowerCase();
      const matches =
        place.name.toLowerCase().includes(q) ||
        place.city.toLowerCase().includes(q) ||
        (place.description || '').toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const cities = Array.from(new Set(allPlaces.map((p) => p.city)));
  const availableCount = allPlaces.filter((p) => p.isAvailable !== false).length;

  return res.status(200).json({
    places: filtered,
    summary: {
      total: allPlaces.length,
      available: availableCount,
      unavailable: allPlaces.length - availableCount,
      citiesCount: cities.length,
    },
  });
}

export function adminCreatePlace(req, res) {
  const validation = validatePlacePayload(req.body, { isPartial: false });
  if (!validation.isValid) {
    return res.status(400).json({
      message: validation.errors[0],
      errors: validation.errors,
    });
  }

  const slugPrefix = validation.data.city
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 3) || 'plc';

  const newPlace = {
    id: `${slugPrefix}-${Date.now().toString(36)}`,
    ...validation.data,
  };

  const created = addPlace(newPlace);
  return res.status(201).json({ place: created });
}

export function adminUpdatePlace(req, res) {
  const { id } = req.params;
  const validation = validatePlacePayload(req.body, { isPartial: true });
  if (!validation.isValid) {
    return res.status(400).json({
      message: validation.errors[0],
      errors: validation.errors,
    });
  }

  const updated = updatePlaceById(id, validation.data);
  if (!updated) {
    return res.status(404).json({ message: 'Place not found.' });
  }

  return res.status(200).json({ place: updated });
}

export function adminDeletePlace(req, res) {
  const { id } = req.params;
  const deleted = deletePlaceById(id);
  if (!deleted) {
    return res.status(404).json({ message: 'Place not found.' });
  }

  return res.status(200).json({ message: 'Place deleted successfully.', id });
}
