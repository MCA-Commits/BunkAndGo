import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeedUsers, SEED_CITIES, SEED_PLACES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DB_PATH = path.join(__dirname, 'db.json');

let memoryCache = null;

function getDbPath() {
  return process.env.BUNKANDGO_DB_PATH || DEFAULT_DB_PATH;
}

function buildInitialData() {
  return {
    users: createSeedUsers(),
    cities: SEED_CITIES.map((city) => ({ ...city })),
    places: SEED_PLACES.map((place) => ({ ...place })),
  };
}

function loadStore() {
  if (memoryCache) return memoryCache;

  const dbPath = getDbPath();
  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, 'utf8');
      const parsed = JSON.parse(raw);
      memoryCache = {
        users: Array.isArray(parsed.users) ? parsed.users : createSeedUsers(),
        cities: Array.isArray(parsed.cities) ? parsed.cities : SEED_CITIES,
        places: Array.isArray(parsed.places) ? parsed.places : SEED_PLACES,
      };
      return memoryCache;
    } catch {
      // Fall back to fresh seed data if db.json was corrupted.
    }
  }

  memoryCache = buildInitialData();
  persistStore();
  return memoryCache;
}

function persistStore() {
  if (!memoryCache) return;
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(memoryCache, null, 2), 'utf8');
}

export function resetStoreForTest() {
  memoryCache = buildInitialData();
  persistStore();
  return memoryCache;
}

export function getUsers() {
  return loadStore().users;
}

export function addUser(user) {
  const store = loadStore();
  store.users.push(user);
  persistStore();
  return user;
}

export function getCities() {
  return loadStore().cities;
}

export function getPlaces() {
  return loadStore().places;
}

export function addPlace(place) {
  const store = loadStore();
  store.places.unshift(place);

  const cityExists = store.cities.some(
    (c) => c.name.toLowerCase() === place.city.toLowerCase()
  );
  if (!cityExists) {
    store.cities.push({
      name: place.city,
      tagline: 'Student getaway destination',
      latitude: place.latitude,
      longitude: place.longitude,
      zoom: 12,
    });
  }

  persistStore();
  return place;
}

export function updatePlaceById(id, updates) {
  const store = loadStore();
  const index = store.places.findIndex((p) => p.id === id);
  if (index === -1) return null;

  store.places[index] = { ...store.places[index], ...updates };
  persistStore();
  return store.places[index];
}

export function deletePlaceById(id) {
  const store = loadStore();
  const index = store.places.findIndex((p) => p.id === id);
  if (index === -1) return false;

  store.places.splice(index, 1);
  persistStore();
  return true;
}
