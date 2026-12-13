import { Router } from 'express';
import {
  allocateDestinationBudget,
  getDestinationPlan,
  listCityPlaces,
  listDestinations,
} from './destination.controller.js';

export const destinationRoutes = Router();

destinationRoutes.get('/', listDestinations);
destinationRoutes.post('/allocate-budget', allocateDestinationBudget);
destinationRoutes.get('/:city/places', listCityPlaces);
destinationRoutes.get('/:city/plan', getDestinationPlan);
