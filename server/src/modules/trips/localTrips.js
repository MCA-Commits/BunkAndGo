import { randomUUID } from 'node:crypto';

const trips = [];
function record(data) {
  return { ...data, id: randomUUID(), createdAt: new Date() };
}

function required(row) {
  if (!row) throw Object.assign(new Error('Trip or entry not found'), { statusCode: 404 });
  return row;
}

function entries(field) {
  const rows = id => required(trips.find(t => t.id === id))[field];
  function find({ tripId, id }) {
    const list = tripId ? rows(tripId) : trips.flatMap(t => t[field]);
    return required(list.find(row => row.id === id));
  }
  return {
    count: ({ where }) => rows(where.tripId).filter(i => i.dayNumber === where.dayNumber).length,
    findFirst: ({ where }) => find(where),
    findMany: ({ where }) => rows(where.tripId),
    create({ data }) {
      const item = record(data);
      rows(data.tripId).unshift(item);
      return item;
    },
    update: ({ where, data }) => Object.assign(find(where), data),
    delete({ where }) {
      const item = find(where);
      const list = rows(where.tripId);
      list.splice(list.indexOf(item), 1);
      return item;
    },
  };
}

export const localTrips = {
  trip: {
    create({ data }) {
      const trip = record({ ...data, expenses: [] });
      trip.items = data.items.create.map(item => record({ ...item, tripId: trip.id }));
      trips.unshift(trip);
      return trip;
    },
    findMany({ where }) {
      return trips.filter(t => t.userId === where?.userId).map(({ items, expenses, ...trip }) =>
        ({ ...trip, _count: { items: items.length, expenses: expenses.length } }));
    },
    findUnique({ where }) {
      const trip = trips.find(t => where.id ? t.id === where.id : t.inviteCode === where.inviteCode);
      if (trip) trip.items.sort((a,b) => a.dayNumber - b.dayNumber || a.orderIndex - b.orderIndex);
      return trip;
    },
  },
  tripItineraryItem: entries('items'),
  expense: entries('expenses'),
};
