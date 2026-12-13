import { getDestinations, getPublicPlaces } from '../destinations/destination.controller.js';
import { localTrips } from './localTrips.js';
import {
  calculateBudgetSplit,
  calculateSettlements,
  generateInviteCode,
} from './trips.utils.js';

const prisma = process.env.DATABASE_URL
  ? new (await import('@prisma/client')).PrismaClient()
  : localTrips;

const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Night'];

/**
 * Pick best-fitting places for a given category within a budget cap.
 */
function pickPlacesForCategory(places, category, maxBudget, count) {
  const matching = places
    .filter((p) => p.category === category && (Number(p.estimatedCost) || 0) <= maxBudget)
    .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));

  const fallback = places
    .filter((p) => p.category === category)
    .sort((a, b) => (Number(a.estimatedCost) || 0) - (Number(b.estimatedCost) || 0));

  const pool = matching.length > 0 ? matching : fallback;
  if (pool.length === 0) return [];

  const picked = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(pool[i % pool.length]);
  }
  return picked;
}

/**
 * Create a new trip and auto-generate a smart Day 1..N itinerary
 * using the 35% Stay / 30% Food / 20% Transport / 15% Spots budget split.
 */
export async function createSmartTrip({
  userId,
  destinationId,
  title,
  totalBudget,
  days,
  groupSize = 1,
  startDate = null,
}) {
  const numDays = Math.max(1, Math.min(14, Number(days) || 2));
  const budget = Math.max(500, Number(totalBudget) || 3000);
  const split = calculateBudgetSplit(budget);

  const allDestinations = getDestinations();
  const normalizedTarget = String(destinationId || '').trim().toLowerCase();
  const city =
    allDestinations.find(
      (d) => d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === normalizedTarget ||
             d.name.toLowerCase() === normalizedTarget
    ) ||
    (Number.isInteger(Number(destinationId))
      ? allDestinations[Number(destinationId) - 1]
      : null);
  const resolvedDestinationId = city
    ? city.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    : destinationId;
  const destination = prisma === localTrips
    ? city && { id: resolvedDestinationId, name: city.name, state: city.state }
    : await prisma.destination.findUnique({ where: { id: Number(destinationId) || destinationId } });

  if (!destination) {
    const err = new Error('Destination not found');
    err.statusCode = 404;
    throw err;
  }

  const allPlaces = prisma === localTrips
    ? getPublicPlaces(city).map(place => ({ ...place, estimatedCost: place.costPerPerson }))
    : await prisma.place.findMany({ where: { destinationId: destination.id } });

  const perDayStay = split.stay / numDays;
  const perDayFood = split.food / numDays;
  const perDayTransport = split.transport / numDays;
  const perDaySpots = split.spots / numDays;

  const stayPlaces = pickPlacesForCategory(allPlaces, 'STAY', perDayStay, numDays);
  const foodPlaces = pickPlacesForCategory(allPlaces, 'RESTAURANT', perDayFood, numDays * 2);
  const spotPlaces = pickPlacesForCategory(allPlaces, 'SPOT', perDaySpots, numDays * 2);
  const transportPlaces = pickPlacesForCategory(allPlaces, 'TRANSPORT', perDayTransport, 1);

  const itineraryItemsData = [];

  for (let day = 1; day <= numDays; day += 1) {
    let order = 1;

    // Morning Spot
    const morningSpot = spotPlaces[(day - 1) * 2];
    if (morningSpot) {
      itineraryItemsData.push({
        dayNumber: day,
        orderIndex: order++,
        timeSlot: TIME_SLOTS[0],
        placeId: morningSpot.id,
        title: morningSpot.name,
        category: 'SPOT',
        estimatedCost: Number(morningSpot.estimatedCost) || 0,
        notes: 'Morning sightseeing',
        votes: 1,
      });
    }

    // Afternoon Food
    const lunchPlace = foodPlaces[(day - 1) * 2];
    if (lunchPlace) {
      itineraryItemsData.push({
        dayNumber: day,
        orderIndex: order++,
        timeSlot: TIME_SLOTS[1],
        placeId: lunchPlace.id,
        title: lunchPlace.name,
        category: 'RESTAURANT',
        estimatedCost: Number(lunchPlace.estimatedCost) || 0,
        notes: 'Student-friendly lunch',
        votes: 1,
      });
    }

    // Evening Spot
    const eveningSpot = spotPlaces[(day - 1) * 2 + 1];
    if (eveningSpot) {
      itineraryItemsData.push({
        dayNumber: day,
        orderIndex: order++,
        timeSlot: TIME_SLOTS[2],
        placeId: eveningSpot.id,
        title: eveningSpot.name,
        category: 'SPOT',
        estimatedCost: Number(eveningSpot.estimatedCost) || 0,
        notes: 'Evening hangout',
        votes: 1,
      });
    }

    // Dinner
    const dinnerPlace = foodPlaces[(day - 1) * 2 + 1];
    if (dinnerPlace) {
      itineraryItemsData.push({
        dayNumber: day,
        orderIndex: order++,
        timeSlot: TIME_SLOTS[2],
        placeId: dinnerPlace.id,
        title: dinnerPlace.name,
        category: 'RESTAURANT',
        estimatedCost: Number(dinnerPlace.estimatedCost) || 0,
        notes: 'Group dinner',
        votes: 1,
      });
    }

    // Day 1 Transport
    if (day === 1 && transportPlaces[0]) {
      itineraryItemsData.push({
        dayNumber: day,
        orderIndex: order++,
        timeSlot: TIME_SLOTS[0],
        placeId: transportPlaces[0].id,
        title: transportPlaces[0].name,
        category: 'TRANSPORT',
        estimatedCost: Number(transportPlaces[0].estimatedCost) || 0,
        notes: 'Local commute / bike rental',
        votes: 1,
      });
    }

    // Night Stay
    const stayPlace = stayPlaces[day - 1];
    if (stayPlace) {
      itineraryItemsData.push({
        dayNumber: day,
        orderIndex: order++,
        timeSlot: TIME_SLOTS[3],
        placeId: stayPlace.id,
        title: stayPlace.name,
        category: 'STAY',
        estimatedCost: Number(stayPlace.estimatedCost) || 0,
        notes: 'Overnight stay',
        votes: 1,
      });
    }
  }

  const inviteCode = generateInviteCode();

  const trip = await prisma.trip.create({
    data: {
      ...(prisma === localTrips && { destination }),
      title: title?.trim() || `${destination.name} Bunk & Go (${numDays}D)`,
      destinationId: destination.id,
      userId,
      totalBudget: budget,
      days: numDays,
      groupSize: Math.max(1, Number(groupSize) || 1),
      inviteCode,
      startDate: startDate ? new Date(startDate) : null,
      items: {
        create: itineraryItemsData,
      },
    },
    include: {
      destination: true,
      items: {
        include: { place: true },
        orderBy: [{ dayNumber: 'asc' }, { orderIndex: 'asc' }],
      },
      expenses: true,
    },
  });

  return {
    ...trip,
    budgetBreakdown: split,
  };
}

/**
 * List all trips for a user.
 */
export async function getUserTrips(userId) {
  const trips = await prisma.trip.findMany({
    where: userId ? { userId } : undefined,
    include: {
      destination: true,
      _count: {
        select: { items: true, expenses: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return trips.map((t) => ({
    ...t,
    budgetBreakdown: calculateBudgetSplit(t.totalBudget),
  }));
}

/**
 * Get full trip details by ID, including timeline items and budget breakdown.
 */
export async function getTripById(tripId) {
  const trip = await prisma.trip.findUnique({
    where: { id: Number(tripId) || tripId },
    include: {
      destination: true,
      items: {
        include: { place: true },
        orderBy: [{ dayNumber: 'asc' }, { orderIndex: 'asc' }],
      },
      expenses: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!trip) {
    const err = new Error('Trip not found');
    err.statusCode = 404;
    throw err;
  }

  return {
    ...trip,
    budgetBreakdown: calculateBudgetSplit(trip.totalBudget),
  };
}

/**
 * Get a group trip room by its shareable invite code.
 */
export async function getTripByInviteCode(inviteCode) {
  const code = String(inviteCode || '').trim().toUpperCase();
  const trip = await prisma.trip.findUnique({
    where: { inviteCode: code },
    include: {
      destination: true,
      items: {
        include: { place: true },
        orderBy: [{ votes: 'desc' }, { dayNumber: 'asc' }, { orderIndex: 'asc' }],
      },
      expenses: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!trip) {
    const err = new Error('Invalid or expired invite code');
    err.statusCode = 404;
    throw err;
  }

  return {
    ...trip,
    budgetBreakdown: calculateBudgetSplit(trip.totalBudget),
  };
}

/**
 * Add a spot or custom activity to a trip's day timeline or voting room.
 */
export async function addItineraryItem(tripId, payload) {
  const id = Number(tripId) || tripId;
  const existingCount = await prisma.tripItineraryItem.count({
    where: { tripId: id, dayNumber: Number(payload.dayNumber) || 1 },
  });

  return prisma.tripItineraryItem.create({
    data: {
      tripId: id,
      placeId: payload.placeId ? Number(payload.placeId) || payload.placeId : null,
      dayNumber: Number(payload.dayNumber) || 1,
      orderIndex: payload.orderIndex || existingCount + 1,
      timeSlot: payload.timeSlot || 'Morning',
      title: payload.title,
      category: payload.category || 'SPOT',
      estimatedCost: Number(payload.estimatedCost) || 0,
      notes: payload.notes || '',
      votes: 1,
    },
    include: { place: true },
  });
}

/**
 * Update an itinerary item (move to another day, change timeSlot, notes, or order).
 */
export async function updateItineraryItem(tripId, itemId, updates) {
  const data = {};
  if (updates.dayNumber !== undefined) data.dayNumber = Number(updates.dayNumber);
  if (updates.orderIndex !== undefined) data.orderIndex = Number(updates.orderIndex);
  if (updates.timeSlot !== undefined) data.timeSlot = updates.timeSlot;
  if (updates.title !== undefined) data.title = updates.title;
  if (updates.estimatedCost !== undefined) data.estimatedCost = Number(updates.estimatedCost);
  if (updates.notes !== undefined) data.notes = updates.notes;

  return prisma.tripItineraryItem.update({
    where: {
      id: Number(itemId) || itemId,
      tripId: Number(tripId) || tripId,
    },
    data,
    include: { place: true },
  });
}

/**
 * Delete an itinerary item from the trip.
 */
export async function deleteItineraryItem(tripId, itemId) {
  return prisma.tripItineraryItem.delete({
    where: {
      id: Number(itemId) || itemId,
      tripId: Number(tripId) || tripId,
    },
  });
}

/**
 * Upvote or downvote a spot in the Group Trip Room.
 */
export async function voteItineraryItem(tripId, itemId, direction = 'up') {
  const delta = direction === 'down' ? -1 : 1;
  const item = await prisma.tripItineraryItem.findFirst({
    where: {
      id: Number(itemId) || itemId,
      tripId: Number(tripId) || tripId,
    },
  });

  if (!item) {
    const err = new Error('Itinerary item not found');
    err.statusCode = 404;
    throw err;
  }

  const nextVotes = Math.max(0, (item.votes || 0) + delta);

  return prisma.tripItineraryItem.update({
    where: { id: item.id },
    data: { votes: nextVotes },
    include: { place: true },
  });
}

/**
 * Add a group expense and return updated "Who owes whom" settlements.
 */
export async function addExpense(tripId, payload) {
  const id = Number(tripId) || tripId;
  const amount = Number(payload.amount);
  if (!amount || amount <= 0) {
    const err = new Error('Expense amount must be greater than 0');
    err.statusCode = 400;
    throw err;
  }

  await prisma.expense.create({
    data: {
      tripId: id,
      title: payload.title?.trim() || 'Group Expense',
      amount,
      category: payload.category || 'FOOD',
      paidByUserId: payload.paidByUserId || null,
      paidByName: payload.paidByName?.trim() || 'Member',
      splitAmong: Array.isArray(payload.splitAmong) ? payload.splitAmong : [],
    },
  });

  return getExpensesAndSettlements(id);
}

/**
 * Fetch all expenses for a trip and calculate "Who owes whom" settlements.
 */
export async function getExpensesAndSettlements(tripId, members = []) {
  const id = Number(tripId) || tripId;
  const expenses = await prisma.expense.findMany({
    where: { tripId: id },
    orderBy: { createdAt: 'desc' },
  });

  const summary = calculateSettlements(expenses, members);

  return {
    expenses,
    ...summary,
  };
}

/**
 * Delete a group expense and recalculate settlements.
 */
export async function deleteExpense(tripId, expenseId) {
  const id = Number(tripId) || tripId;
  await prisma.expense.delete({
    where: {
      id: Number(expenseId) || expenseId,
      tripId: id,
    },
  });

  return getExpensesAndSettlements(id);
}
