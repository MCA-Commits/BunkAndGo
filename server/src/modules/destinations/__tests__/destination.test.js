import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../../../app.js';
import { resetStoreForTest } from '../../../data/store.js';
import { DESTINATIONS } from '../data/seedDestinations.js';
import { allocateBudget } from '../services/budgetEngine.service.js';

describe('Destination fallback data and budget engine', () => {
  let server;
  let baseUrl;
  let tempDbPath;

  before(async () => {
    tempDbPath = path.join(os.tmpdir(), `bunkandgo-destinations-${Date.now()}.json`);
    process.env.BUNKANDGO_DB_PATH = tempDbPath;
    resetStoreForTest();

    await new Promise((resolve) => {
      server = createApp().listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (tempDbPath && fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
  });

  it('provides six destinations with seven budget-friendly places each', () => {
    assert.equal(DESTINATIONS.length, 6);
    for (const destination of DESTINATIONS) {
      assert.equal(destination.places.length, 7);
      assert.ok(destination.places.every((place) => place.costPerPerson >= 0 && place.costPerPerson <= 1200));
    }
  });

  it('returns legacy Explorer categories and applies cost and cheap-place filters', async () => {
    const response = await fetch(
      `${baseUrl}/api/destinations/Chennai/places?category=SPOT&maxCost=0&cheapAndBest=true`
    );
    assert.equal(response.status, 200);
    const { places } = await response.json();
    assert.ok(places.length > 0);
    assert.ok(places.every((place) =>
      place.city === 'Chennai' &&
      place.category === 'SPOT' &&
      place.costPerPerson === 0 &&
      place.isCheapAndBest
    ));
  });

  it('lists destination counts and accepts the POST budget-allocation contract', async () => {
    const destinationsResponse = await fetch(`${baseUrl}/api/destinations`);
    const { destinations } = await destinationsResponse.json();
    assert.equal(destinations.length, 6);
    assert.ok(destinations.every((destination) => destination.placeCount === 7 && destination.spotCount > 0));

    const planResponse = await fetch(`${baseUrl}/api/destinations/allocate-budget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: { name: 'Pondicherry' },
        totalBudget: 12000,
        squadSize: 4,
        days: 2,
      }),
    });
    assert.equal(planResponse.status, 200);
    const plan = await planResponse.json();
    assert.equal(plan.destination, 'Pondicherry');
    assert.equal(plan.budgetPerHead, 3000);
    assert.ok(plan.totalEstimatedCost <= plan.budgetPerHead);
  });

  it('keeps recommendations within the per-head budget and returns three slots per day', async () => {
    const response = await fetch(`${baseUrl}/api/destinations/Chennai/plan?budget=8000&squad=4&days=2`);
    assert.equal(response.status, 200);
    const plan = await response.json();
    assert.equal(plan.budgetPerHead, 2000);
    assert.equal(plan.perDayPerHead, 1000);
    assert.equal(plan.itinerary.length, 2);
    assert.ok(plan.itinerary.every((day) => day.slots.length === 3));
    assert.ok(plan.totalEstimatedCost <= plan.budgetPerHead);
    assert.equal(plan.totalEstimatedCost + plan.remainingBuffer, plan.budgetPerHead);
  });

  it('rejects invalid filters and unknown destinations explicitly', async () => {
    const invalidFilter = await fetch(`${baseUrl}/api/destinations/Chennai/places?maxCost=-1`);
    assert.equal(invalidFilter.status, 400);
    const unknownDestination = await fetch(`${baseUrl}/api/destinations/Unknown/places`);
    assert.equal(unknownDestination.status, 404);
  });

  it('splits rounding remainder into activities and marks free recommendations', () => {
    const plan = allocateBudget({
      destination: {
        name: 'Test',
        places: [
          { id: 'free', name: 'Free lookout', category: 'SIGHTSEEING', costPerPerson: 0, rating: 4.8, timeSlot: 'Morning' },
        ],
      },
      totalBudget: 10,
      squadSize: 3,
      days: 1,
    });

    assert.equal(plan.budgetPerHead, 3);
    assert.deepEqual(plan.categoryAllocation, {
      stay: 1,
      food: 0,
      localTransport: 0,
      sightseeingActivities: 2,
    });
    assert.ok(plan.recommendedPlaces[0].badges.includes('Best Value Pick'));
    assert.ok(plan.recommendedPlaces[0].badges.includes('Free Spot'));
    assert.equal(plan.remainingBuffer, 3);
  });
});
