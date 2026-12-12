const CATEGORY_RATIOS = {
  stay: 0.35,
  food: 0.25,
  localTransport: 0.2,
  sightseeingActivities: 0.2,
};

const DAY_SLOTS = ['Morning', 'Afternoon', 'Evening'];

function getBudgetCategory(category) {
  switch (String(category || '').toUpperCase()) {
    case 'STAY':
      return 'stay';
    case 'FOOD':
    case 'RESTAURANT':
      return 'food';
    case 'TRANSPORT':
      return 'localTransport';
    case 'SIGHTSEEING':
    case 'ADVENTURE':
    case 'SPOT':
      return 'sightseeingActivities';
    default:
      return null;
  }
}

function getSlot(timeSlot) {
  const normalized = String(timeSlot || '').toLowerCase();
  if (normalized === 'morning') return 'Morning';
  if (normalized === 'afternoon') return 'Afternoon';
  if (normalized === 'evening' || normalized === 'night') return 'Evening';
  return null;
}

function roundScore(score) {
  return Number(score.toFixed(4));
}

export function getPlaceValueScore(place) {
  const cost = Number(place.costPerPerson) || 0;
  const rating = Number(place.rating) || 0;
  return rating / (cost + 100) + (place.isCheapAndBest ? 0.25 : 0);
}

function getCategoryAllocations(budgetPerHead) {
  const allocations = {};
  let allocated = 0;

  for (const [category, ratio] of Object.entries(CATEGORY_RATIOS)) {
    if (category === 'sightseeingActivities') continue;
    allocations[category] = Math.floor(budgetPerHead * ratio);
    allocated += allocations[category];
  }
  allocations.sightseeingActivities = budgetPerHead - allocated;
  return allocations;
}

function validateInput({ destination, totalBudget, squadSize, days }) {
  if (!destination || !Array.isArray(destination.places)) {
    throw new TypeError('A destination with a places array is required.');
  }
  if (!Number.isSafeInteger(totalBudget) || totalBudget < 0) {
    throw new RangeError('totalBudget must be a non-negative whole number.');
  }
  if (!Number.isSafeInteger(squadSize) || squadSize < 1) {
    throw new RangeError('squadSize must be a positive whole number.');
  }
  if (!Number.isSafeInteger(days) || days < 1 || days > 14) {
    throw new RangeError('days must be a whole number between 1 and 14.');
  }
}

export function allocateBudget({ destination, totalBudget, squadSize, days }) {
  validateInput({ destination, totalBudget, squadSize, days });

  const budgetPerHead = Math.floor(totalBudget / squadSize);
  const perDayPerHead = Math.floor(budgetPerHead / days);
  const categoryAllocation = getCategoryAllocations(budgetPerHead);
  const categorySpend = Object.fromEntries(
    Object.keys(CATEGORY_RATIOS).map((category) => [category, 0])
  );
  const rankedPlaces = destination.places
    .map((place, index) => {
      const cost = Number(place.costPerPerson);
      const discountPct = Number(place.studentDiscountPct) || 0;
      const budgetCategory = getBudgetCategory(place.category);
      if (!Number.isFinite(cost) || cost < 0 || !budgetCategory) return null;

      const savings = Math.floor((cost * Math.min(Math.max(discountPct, 0), 100)) / 100);
      return {
        place,
        index,
        budgetCategory,
        cost,
        savings,
        estimatedCost: cost - savings,
        valueScore: getPlaceValueScore(place),
      };
    })
    .filter(Boolean)
    .sort((left, right) => right.valueScore - left.valueScore || left.index - right.index);

  const usedPlaceIds = new Set();
  const selectedPlaces = [];
  const itinerary = [];
  let totalEstimatedCost = 0;
  let totalEstimatedSavings = 0;

  for (let dayNumber = 1; dayNumber <= days; dayNumber += 1) {
    const day = { day: dayNumber, slots: [] };

    for (const timeSlot of DAY_SLOTS) {
      const candidate = rankedPlaces.find((item) => {
        const placeId = item.place.id || `${item.place.name}-${item.index}`;
        if (usedPlaceIds.has(placeId) || getSlot(item.place.timeSlot) !== timeSlot) return false;
        if (categorySpend[item.budgetCategory] + item.estimatedCost > categoryAllocation[item.budgetCategory]) {
          return false;
        }
        return totalEstimatedCost + item.estimatedCost <= budgetPerHead;
      });

      if (!candidate) {
        day.slots.push({ timeSlot, place: null });
        continue;
      }

      const placeId = candidate.place.id || `${candidate.place.name}-${candidate.index}`;
      usedPlaceIds.add(placeId);
      categorySpend[candidate.budgetCategory] += candidate.estimatedCost;
      totalEstimatedCost += candidate.estimatedCost;
      totalEstimatedSavings += candidate.savings;

      const selected = {
        ...candidate.place,
        estimatedCost: candidate.estimatedCost,
        estimatedSavings: candidate.savings,
        valueScore: roundScore(candidate.valueScore),
        badges: [],
      };
      selectedPlaces.push(selected);
      day.slots.push({ timeSlot, place: selected });
    }

    itinerary.push(day);
  }

  if (selectedPlaces.length > 0) {
    const bestValue = selectedPlaces.reduce((best, place) =>
      place.valueScore > best.valueScore ? place : best
    );
    bestValue.badges.push('Best Value Pick');
    for (const place of selectedPlaces) {
      if (place.costPerPerson === 0) place.badges.push('Free Spot');
    }
  }

  return {
    destination: destination.name,
    totalBudget,
    squadSize,
    days,
    budgetPerHead,
    perDayPerHead,
    categoryAllocation,
    categorySpend,
    recommendedPlaces: selectedPlaces,
    itinerary,
    totalEstimatedCost,
    totalEstimatedSavings,
    remainingBuffer: budgetPerHead - totalEstimatedCost,
  };
}
