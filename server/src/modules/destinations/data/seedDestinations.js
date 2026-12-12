const image = {
  beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
  hills: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
  food: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80',
  stay: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
  ride: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
  heritage: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=900&q=80',
  lake: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
};

function createPlaces(city, slug, coordinates, entries, locations = []) {
  return entries.map((entry, index) => {
    const [name, category, costPerPerson, rating, timeSlot, description, isCheapAndBest, tags, photo, studentDiscountPct = 0, durationHours = 2] = entry;
    const offset = (index - 3) * 0.003;
    return {
      id: `${slug}-${index + 1}`,
      name,
      category,
      city,
      costPerPerson,
      studentDiscountPct,
      rating,
      timeSlot,
      durationHours,
      isCheapAndBest,
      tags,
      imageUrl: photo,
      description,
      latitude: locations[index]?.[0] ?? Number((coordinates[0] + offset).toFixed(5)),
      longitude: locations[index]?.[1] ?? Number((coordinates[1] - offset).toFixed(5)),
    };
  });
}

export const DESTINATIONS = [
  {
    name: 'Chennai',
    state: 'Tamil Nadu',
    tagline: 'Sunrise beaches, heritage streets and legendary local eats.',
    heroImage: image.beach,
    bestSeason: 'November to February',
    idealDays: 2,
    minBudgetPerHead: 1600,
    coordinates: [13.0827, 80.2707],
    places: createPlaces('Chennai', 'chn', [13.0827, 80.2707], [
      ['Broadlands Heritage Hostel dorm bed', 'STAY', 550, 4.3, 'Night', 'Simple, characterful budget dorms in Triplicane, a short walk from Marina Beach.', true, ['hostel', 'dorm', 'heritage'], image.stay, 5, 8],
      ['Ratna Cafe, Triplicane', 'FOOD', 180, 4.6, 'Morning', 'A filling idli-and-sambar breakfast at a much-loved local institution.', true, ['breakfast', 'south-indian', 'student-favourite'], image.food, 0, 1],
      ['Sowcarpet street-food walk', 'FOOD', 250, 4.5, 'Evening', 'Share chaat, kachoris and sweets across the lively lanes of George Town.', true, ['street-food', 'vegetarian', 'group'], image.food, 0, 2],
      ['Chennai Metro day travel estimate', 'TRANSPORT', 180, 4.4, 'Afternoon', 'Allow for metro rides and short city transfers between central sights.', true, ['metro', 'local-travel'], image.ride, 0, 3],
      ['Marina Beach sunrise walk', 'SIGHTSEEING', 0, 4.7, 'Morning', 'Walk the broad shoreline at sunrise; swimming is unsafe due to strong currents.', true, ['beach', 'free', 'sunrise'], image.beach, 0, 1],
      ['Kapaleeshwarar Temple and Mylapore', 'SIGHTSEEING', 0, 4.8, 'Afternoon', 'Explore the historic temple exterior, tank and surrounding Mylapore streets; donations are optional.', true, ['temple', 'heritage', 'free'], image.heritage, 0, 2],
      ['Besant Nagar to Elliot’s Beach cycle rental', 'ADVENTURE', 300, 4.4, 'Evening', 'A shared bicycle hire estimate for an easy coastal ride and beachside stop.', true, ['cycling', 'coast', 'outdoors'], image.ride, 0, 2],
    ], [
      [13.0631, 80.2725], [13.0596, 80.2738], [13.088, 80.278], [13.0827, 80.2707],
      [13.05, 80.2824], [13.0339, 80.2699], [13.0067, 80.2564],
    ]),
  },
  {
    name: 'Ooty',
    state: 'Tamil Nadu',
    tagline: 'Cool mountain air, tea gardens and Nilgiri views on a student budget.',
    heroImage: image.hills,
    bestSeason: 'October to June',
    idealDays: 2,
    minBudgetPerHead: 2200,
    coordinates: [11.4102, 76.695],
    places: createPlaces('Ooty', 'ooty', [11.4102, 76.695], [
      ['Zostel Ooty shared dorm bed', 'STAY', 700, 4.6, 'Night', 'Shared backpacker dorm estimate; confirm seasonal rates and availability before booking.', true, ['hostel', 'dorm', 'hill-view'], image.stay, 0, 8],
      ['Ooty bus stand tiffin cafe', 'FOOD', 160, 4.3, 'Morning', 'Budget idli, dosa and filter coffee near the central bus stand.', true, ['breakfast', 'south-indian', 'budget'], image.food, 0, 1],
      ['Local Nilgiri meals at Charring Cross', 'FOOD', 240, 4.3, 'Evening', 'A simple rice meal or veg thali at a no-frills town restaurant.', true, ['thali', 'local-food', 'budget'], image.food, 0, 1],
      ['Shared town bus and local transfers', 'TRANSPORT', 250, 4.2, 'Afternoon', 'Estimated local bus fares for getting between town and nearby viewpoints.', true, ['bus', 'local-travel'], image.ride, 0, 3],
      ['Doddabetta Peak viewpoint', 'SIGHTSEEING', 50, 4.6, 'Morning', 'Enjoy Nilgiri panoramas from the highest peak in the range; small local fees may apply.', true, ['viewpoint', 'mountains', 'photo-stop'], image.hills, 0, 2],
      ['Government Botanical Garden', 'SIGHTSEEING', 50, 4.5, 'Afternoon', 'Stroll the hillside lawns and conservatory; entry fee is budgeted at the standard local rate.', true, ['garden', 'walk', 'nature'], image.lake, 0, 2],
      ['Tea factory and tasting visit', 'ADVENTURE', 100, 4.4, 'Evening', 'See tea processing and sample Nilgiri tea at a small local factory.', true, ['tea', 'local-experience', 'indoors'], image.heritage, 0, 1],
    ], [
      [11.402, 76.7124], [11.411, 76.695], [11.4105, 76.6955], [11.4102, 76.695],
      [11.4008, 76.7358], [11.4137, 76.6952], [11.418, 76.695],
    ]),
  },
  {
    name: 'Pondicherry',
    state: 'Puducherry',
    tagline: 'French Quarter lanes, relaxed beaches and affordable coastal rides.',
    heroImage: image.beach,
    bestSeason: 'October to March',
    idealDays: 2,
    minBudgetPerHead: 1800,
    coordinates: [11.9416, 79.8083],
    places: createPlaces('Pondicherry', 'pondy', [11.9416, 79.8083], [
      ['Micasa Hostel shared dorm bed', 'STAY', 600, 4.6, 'Night', 'Shared dorm estimate near the central area; check current rates for weekends.', true, ['hostel', 'dorm', 'backpacker'], image.stay, 0, 8],
      ['Surguru vegetarian breakfast', 'FOOD', 180, 4.4, 'Morning', 'Dosas, idlis and coffee at a popular local vegetarian restaurant.', true, ['breakfast', 'south-indian', 'vegetarian'], image.food, 0, 1],
      ['Mission Street budget meal', 'FOOD', 250, 4.3, 'Evening', 'Affordable South Indian meals around the central market streets.', true, ['local-food', 'thali', 'budget'], image.food, 0, 1],
      ['Scooter hire share estimate', 'TRANSPORT', 350, 4.5, 'Afternoon', 'Estimated per-person share for a day scooter rental; verify licence and rental terms.', true, ['scooter', 'coastal-ride', 'local-travel'], image.ride, 0, 4],
      ['Rock Beach and Promenade', 'SIGHTSEEING', 0, 4.8, 'Morning', 'Free early-morning or evening stroll along the vehicle-free seafront promenade.', true, ['beach', 'free', 'sunrise'], image.beach, 0, 2],
      ['White Town heritage streets', 'SIGHTSEEING', 0, 4.7, 'Afternoon', 'Explore the French Quarter’s colourful facades and public streets on foot.', true, ['heritage', 'walking', 'free'], image.heritage, 0, 2],
      ['Paradise Beach ferry', 'ADVENTURE', 450, 4.4, 'Evening', 'Budget estimate for the return ferry to the beach; check current boat schedules and fees.', false, ['beach', 'ferry', 'day-trip'], image.beach, 0, 3],
    ], [
      [11.9445, 79.8364], [11.9367, 79.8265], [11.9355, 79.8292], [11.935, 79.829],
      [11.9338, 79.8358], [11.9308, 79.8336], [11.9049, 79.817],
    ]),
  },
  {
    name: 'Kodaikanal',
    state: 'Tamil Nadu',
    tagline: 'Pine-scented trails, lake loops and misty viewpoints for less.',
    heroImage: image.hills,
    bestSeason: 'April to June and September to October',
    idealDays: 2,
    minBudgetPerHead: 2100,
    coordinates: [10.2381, 77.4892],
    places: createPlaces('Kodaikanal', 'kodai', [10.2381, 77.4892], [
      ['Zostel Kodaikanal shared dorm bed', 'STAY', 650, 4.6, 'Night', 'Shared dorm estimate at a backpacker stay; confirm the latest rates before travel.', true, ['hostel', 'dorm', 'hills'], image.stay, 0, 8],
      ['Astoria Veg Mess breakfast', 'FOOD', 160, 4.3, 'Morning', 'Affordable South Indian tiffin and hot tea near the town centre.', true, ['breakfast', 'vegetarian', 'budget'], image.food, 0, 1],
      ['Town-centre veg thali', 'FOOD', 240, 4.3, 'Evening', 'Simple rice meals and local sides at a budget-friendly town restaurant.', true, ['thali', 'local-food', 'budget'], image.food, 0, 1],
      ['Shared local bus and transfer allowance', 'TRANSPORT', 250, 4.1, 'Afternoon', 'Estimated local bus and shared-transfer costs for nearby town attractions.', true, ['bus', 'local-travel', 'shared'], image.ride, 0, 3],
      ['Coaker’s Walk', 'SIGHTSEEING', 30, 4.7, 'Morning', 'Cliffside paved walk with wide valley views; entry fee estimate included.', true, ['viewpoint', 'walking', 'sunrise'], image.hills, 0, 1],
      ['Pine Forest and Pillar Rocks', 'SIGHTSEEING', 50, 4.6, 'Afternoon', 'Visit the pine trails and public viewpoint area; fees are estimated and can vary.', true, ['forest', 'viewpoint', 'nature'], image.hills, 0, 3],
      ['Kodai Lake cycle hire', 'ADVENTURE', 150, 4.5, 'Evening', 'Share a bicycle hire for a relaxed loop around the lake promenade.', true, ['cycling', 'lake', 'outdoors'], image.lake, 0, 1],
    ], [
      [10.2442, 77.4795], [10.2389, 77.4898], [10.238, 77.489], [10.2381, 77.4892],
      [10.2305, 77.4932], [10.2131, 77.4694], [10.2338, 77.4872],
    ]),
  },
  {
    name: 'Mahabalipuram',
    state: 'Tamil Nadu',
    tagline: 'Ancient shore temples, sculpted stone and a breezy free beach.',
    heroImage: image.heritage,
    bestSeason: 'November to February',
    idealDays: 1,
    minBudgetPerHead: 1300,
    coordinates: [12.6269, 80.1927],
    places: createPlaces('Mahabalipuram', 'mahab', [12.6269, 80.1927], [
      ['Budget guesthouse shared room', 'STAY', 500, 4.2, 'Night', 'Simple shared-room budget estimate in town, within reach of the monuments.', true, ['guesthouse', 'budget-stay', 'group'], image.stay, 0, 8],
      ['Local tiffin breakfast near East Raja Street', 'FOOD', 150, 4.3, 'Morning', 'Idli, pongal or dosa at a small local breakfast place.', true, ['breakfast', 'south-indian', 'budget'], image.food, 0, 1],
      ['Seafood and veg meals on Othavadai Street', 'FOOD', 280, 4.2, 'Evening', 'Choose an affordable veg meal or shared seafood plate; menu prices vary by season.', true, ['local-food', 'seafood', 'group'], image.food, 0, 1],
      ['Chennai–Mahabalipuram shared bus and town travel', 'TRANSPORT', 250, 4.2, 'Afternoon', 'Estimated share of public bus and short local transfers; intercity fare varies by origin.', true, ['bus', 'shared', 'local-travel'], image.ride, 0, 3],
      ['Mahabalipuram public beach walk', 'SIGHTSEEING', 0, 4.5, 'Morning', 'Enjoy the public shoreline and fishing village atmosphere; follow local sea-safety advice.', true, ['beach', 'free', 'coast'], image.beach, 0, 1],
      ['Shore Temple entry', 'SIGHTSEEING', 40, 4.7, 'Afternoon', 'Explore the UNESCO-listed Shore Temple complex; listed fee is a budget estimate.', true, ['heritage', 'temple', 'unesco'], image.heritage, 0, 2],
      ['Pancha Rathas monument entry', 'SIGHTSEEING', 40, 4.6, 'Evening', 'See the monolithic rock-cut monuments; entry estimates can change for visitors.', true, ['heritage', 'architecture', 'unesco'], image.heritage, 0, 2],
    ], [
      [12.62, 80.19], [12.62, 80.19], [12.62, 80.19], [12.62, 80.19],
      [12.6164, 80.199], [12.6166, 80.1993], [12.6208, 80.1986],
    ]),
  },
  {
    name: 'Yercaud',
    state: 'Tamil Nadu',
    tagline: 'Quiet Eastern Ghats viewpoints, coffee country and low-cost lake days.',
    heroImage: image.lake,
    bestSeason: 'October to June',
    idealDays: 2,
    minBudgetPerHead: 1500,
    coordinates: [11.7753, 78.2094],
    places: createPlaces('Yercaud', 'yercaud', [11.7753, 78.2094], [
      ['Budget homestay shared room', 'STAY', 500, 4.3, 'Night', 'Simple shared-room estimate near Yercaud town; confirm meal and occupancy details.', true, ['homestay', 'budget-stay', 'group'], image.stay, 0, 8],
      ['Town tiffin and filter coffee', 'FOOD', 150, 4.2, 'Morning', 'Budget breakfast of idli, dosa or pongal at a local town eatery.', true, ['breakfast', 'south-indian', 'budget'], image.food, 0, 1],
      ['Local coffee-country veg meal', 'FOOD', 220, 4.2, 'Evening', 'Simple vegetarian meal at a family-run restaurant in town.', true, ['local-food', 'vegetarian', 'budget'], image.food, 0, 1],
      ['Shared jeep and local bus allowance', 'TRANSPORT', 300, 4.1, 'Afternoon', 'Estimated shared local transfers for viewpoints and the lake; confirm fares locally.', true, ['shared', 'jeep', 'local-travel'], image.ride, 0, 3],
      ['Yercaud Lake and Anna Park grounds', 'SIGHTSEEING', 0, 4.4, 'Morning', 'Walk around the lake and public grounds; boating has a separate optional fee.', true, ['lake', 'free', 'walking'], image.lake, 0, 2],
      ['Lady’s Seat viewpoint', 'SIGHTSEEING', 0, 4.5, 'Afternoon', 'Free roadside viewpoint over Salem plains; best visited in clear weather.', true, ['viewpoint', 'free', 'sunset'], image.hills, 0, 1],
      ['Kiliyur Falls trail', 'ADVENTURE', 0, 4.3, 'Evening', 'A scenic walk to the falls; trail conditions and water flow depend on season.', true, ['waterfall', 'hiking', 'nature'], image.hills, 0, 3],
    ], [
      [11.7753, 78.2094], [11.7748, 78.209], [11.775, 78.2095], [11.7753, 78.2094],
      [11.7741, 78.207], [11.7768, 78.205], [11.755, 78.204],
    ]),
  },
];

export const SEED_DESTINATIONS = DESTINATIONS;
