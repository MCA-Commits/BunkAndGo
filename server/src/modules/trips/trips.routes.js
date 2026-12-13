import { Router } from 'express';
import * as tripsController from './trips.controller.js';

const router = Router();

// Trip CRUD & Smart Itinerary Generation
router.post('/', tripsController.createTrip);
router.get('/', tripsController.listTrips);

// Group Invite Link Room
router.get('/invite/:inviteCode', tripsController.getTripByInvite);

// Single Trip & Timeline
router.get('/:tripId', tripsController.getTrip);
router.post('/:tripId/items', tripsController.addItem);
router.patch('/:tripId/items/:itemId', tripsController.updateItem);
router.delete('/:tripId/items/:itemId', tripsController.removeItem);

// Group Spot Voting
router.post('/:tripId/items/:itemId/vote', tripsController.voteItem);

// Group Bill Splitter ("Who owes whom")
router.get('/:tripId/expenses', tripsController.getExpenses);
router.post('/:tripId/expenses', tripsController.addExpense);
router.delete('/:tripId/expenses/:expenseId', tripsController.removeExpense);

export default router;
