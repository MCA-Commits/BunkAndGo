import { Router } from 'express';
import { authenticateJWT, requireAdmin } from '../auth/index.js';
import { destinationRoutes } from './destination.routes.js';
import {
  adminCreatePlace,
  adminDeletePlace,
  adminListPlaces,
  adminUpdatePlace,
} from './places.controller.js';

export const destinationsRouter = Router();
destinationsRouter.use(destinationRoutes);

export const adminPlacesRouter = Router();
adminPlacesRouter.use(authenticateJWT, requireAdmin);
adminPlacesRouter.get('/', adminListPlaces);
adminPlacesRouter.post('/', adminCreatePlace);
adminPlacesRouter.put('/:id', adminUpdatePlace);
adminPlacesRouter.patch('/:id', adminUpdatePlace);
adminPlacesRouter.delete('/:id', adminDeletePlace);
