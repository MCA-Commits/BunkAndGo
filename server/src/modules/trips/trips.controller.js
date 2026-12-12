import * as tripsService from './trips.service.js';

function handleError(res, error) {
  const status = error.statusCode || 500;
  return res.status(status).json({
    success: false,
    message: error.message || 'Internal server error',
  });
}

export async function createTrip(req, res) {
  try {
    const userId = req.user?.id || req.body.userId;
    const { destinationId, title, totalBudget, days, groupSize, startDate } = req.body;

    if (!destinationId || !totalBudget || !days) {
      return res.status(400).json({
        success: false,
        message: 'destinationId, totalBudget, and days are required',
      });
    }

    const trip = await tripsService.createSmartTrip({
      userId,
      destinationId,
      title,
      totalBudget,
      days,
      groupSize,
      startDate,
    });

    return res.status(201).json({ success: true, data: trip });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function listTrips(req, res) {
  try {
    const userId = req.user?.id || req.query.userId;
    const trips = await tripsService.getUserTrips(userId);
    return res.json({ success: true, data: trips });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getTrip(req, res) {
  try {
    const trip = await tripsService.getTripById(req.params.tripId);
    return res.json({ success: true, data: trip });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getTripByInvite(req, res) {
  try {
    const trip = await tripsService.getTripByInviteCode(req.params.inviteCode);
    return res.json({ success: true, data: trip });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function addItem(req, res) {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Item title is required',
      });
    }
    const item = await tripsService.addItineraryItem(req.params.tripId, req.body);
    return res.status(201).json({ success: true, data: item });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateItem(req, res) {
  try {
    const item = await tripsService.updateItineraryItem(
      req.params.tripId,
      req.params.itemId,
      req.body
    );
    return res.json({ success: true, data: item });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function removeItem(req, res) {
  try {
    await tripsService.deleteItineraryItem(req.params.tripId, req.params.itemId);
    return res.json({ success: true, message: 'Itinerary item removed' });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function voteItem(req, res) {
  try {
    const direction = req.body?.direction || 'up';
    const item = await tripsService.voteItineraryItem(
      req.params.tripId,
      req.params.itemId,
      direction
    );
    return res.json({ success: true, data: item });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getExpenses(req, res) {
  try {
    const membersParam = req.query.members
      ? String(req.query.members).split(',').map((m) => m.trim())
      : [];
    const result = await tripsService.getExpensesAndSettlements(
      req.params.tripId,
      membersParam
    );
    return res.json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function addExpense(req, res) {
  try {
    const result = await tripsService.addExpense(req.params.tripId, {
      ...req.body,
      paidByUserId: req.user?.id || req.body.paidByUserId,
    });
    return res.status(201).json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function removeExpense(req, res) {
  try {
    const result = await tripsService.deleteExpense(
      req.params.tripId,
      req.params.expenseId
    );
    return res.json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
}
