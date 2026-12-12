import { Router } from 'express';
import { authenticateJWT, requireAdmin } from '../auth/index.js';
import {
  adminCreatePlace,
  adminDeletePlace,
  adminListPlaces,
  adminUpdatePlace,
  listCityPlaces,
  listDestinations,
} from './places.controller.js';

export const destinationsRouter = Router();
destinationsRouter.get('/', listDestinations);
destinationsRouter.get('/:city/places', listCityPlaces);

export const adminPlacesRouter = Router();
adminPlacesRouter.use(authenticateJWT, requireAdmin);
adminPlacesRouter.get('/', adminListPlaces);
adminPlacesRouter.post('/', adminCreatePlace);
adminPlacesRouter.put('/:id', adminUpdatePlace);
adminPlacesRouter.patch('/:id', adminUpdatePlace);
adminPlacesRouter.delete('/:id', adminDeletePlace);
