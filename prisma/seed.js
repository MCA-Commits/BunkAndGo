import { PrismaClient } from '@prisma/client';
import { DESTINATIONS } from '../server/src/modules/destinations/data/seedDestinations.js';

const prisma = new PrismaClient();

try {
  for (const destination of DESTINATIONS) {
    const { places, coordinates: _coordinates, ...destinationData } = destination;
    const savedDestination = await prisma.destination.upsert({
      where: { name: destination.name },
      create: destinationData,
      update: destinationData,
    });

    for (const place of places) {
      const { id: _id, city: _city, latitude: _latitude, longitude: _longitude, ...placeData } = place;
      const data = {
        ...placeData,
        destinationId: savedDestination.id,
      };
      await prisma.place.upsert({
        where: {
          destinationId_name: {
            destinationId: savedDestination.id,
            name: place.name,
          },
        },
        create: data,
        update: data,
      });
    }
  }

  await prisma.budgetTemplate.upsert({
    where: { name: 'Student budget' },
    create: { name: 'Student budget' },
    update: {
      stayPct: 35,
      foodPct: 25,
      localTransportPct: 20,
      sightseeingActivitiesPct: 20,
    },
  });
  console.log(`Seeded ${DESTINATIONS.length} destinations and ${DESTINATIONS.reduce((count, item) => count + item.places.length, 0)} places.`);
} finally {
  await prisma.$disconnect();
}
