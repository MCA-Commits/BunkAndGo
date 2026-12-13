const crypto = require('crypto');

let prisma = null;
try {
  const { PrismaClient } = require('@prisma/client');
  prisma = new PrismaClient();
} catch (error) {
  prisma = null;
}

const inMemoryBookings = [];
const validBookingTypes = new Set([
  'STAY',
  'BIKE_RENTAL',
  'RESTAURANT_TABLE',
  'ACTIVITY_PASS',
]);

function roundAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Invalid booking amount');
  }
  return Math.round(amount * 100) / 100;
}

function normalizeItems(body) {
  if (Array.isArray(body.items) && body.items.length) return body.items;
  if (body.place_id && body.booking_type) {
    return [{
      place_id: body.place_id,
      booking_type: body.booking_type,
      quantity: body.quantity,
      unit_price: body.unit_price,
    }];
  }
  throw new Error('At least one booking item is required');
}

function generateQrCode() {
  const first = crypto.randomBytes(3).toString('hex').toUpperCase();
  const second = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BUNK&GO-${first}-${second}`;
}

function makeId(prefix) {
  return `${prefix}-${crypto.randomBytes(8).toString('hex')}`;
}

async function savePendingBooking(data) {
  if (prisma?.bookings?.create) {
    return prisma.bookings.create({ data });
  }
  const booking = {
    id: makeId('booking'),
    trip_id: data.trip_id,
    user_id: data.user_id,
    place_id: data.place_id,
    booking_type: data.booking_type,
    booking_date: data.booking_date,
    quantity: data.quantity,
    total_amount: data.total_amount,
    payment_status: 'PENDING',
    razorpay_order_id: data.razorpay_order_id,
    qr_ticket_code: null,
  };
  inMemoryBookings.push(booking);
  return booking;
}

async function updatePaidBooking(id) {
  if (prisma?.bookings?.update) {
    return prisma.bookings.update({
      where: { id: String(id) },
      data: {
        payment_status: 'PAID',
        qr_ticket_code: generateQrCode(),
      },
    });
  }
  const booking = inMemoryBookings.find((item) => item.id === String(id));
  if (!booking) throw new Error('Booking not found');
  booking.payment_status = 'PAID';
  booking.qr_ticket_code = generateQrCode();
  return booking;
}

async function findUserBookings(userId) {
  if (prisma?.bookings?.findMany) {
    return prisma.bookings.findMany({
      where: { user_id: String(userId) },
      orderBy: { booking_date: 'desc' },
    });
  }
  return inMemoryBookings
    .filter((booking) => booking.user_id === String(userId))
    .sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));
}

async function createBookingOrder(req, res) {
  try {
    const { user_id, trip_id = null, booking_date } = req.body;
    if (!user_id || !booking_date) {
      return res.status(400).json({ message: 'user_id and booking_date are required' });
    }

    const items = normalizeItems(req.body).map((item) => {
      if (!validBookingTypes.has(item.booking_type)) {
        throw new Error(`Invalid booking_type: ${item.booking_type}`);
      }
      if (!item.place_id) throw new Error('place_id is required');
      const quantity = Number.parseInt(item.quantity, 10);
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error('quantity must be a positive integer');
      }
      return {
        place_id: String(item.place_id),
        booking_type: item.booking_type,
        quantity,
        unit_price: roundAmount(item.unit_price),
      };
    });

    const totalAmount = roundAmount(
      items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    );
    if (totalAmount <= 0) {
      return res.status(400).json({ message: 'total_amount must be greater than zero' });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    let razorpayOrderId;
    let sandbox = false;

    if (keyId && keySecret) {
      try {
        const Razorpay = require('razorpay');
        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const order = await razorpay.orders.create({
          amount: Math.round(totalAmount * 100),
          currency: 'INR',
          receipt: makeId('bunkgo').slice(0, 40),
        });
        razorpayOrderId = order.id;
      } catch (error) {
        sandbox = true;
        razorpayOrderId = makeId('demo_order');
      }
    } else {
      sandbox = true;
      razorpayOrderId = makeId('demo_order');
    }

    const records = [];
    for (const item of items) {
      const record = await savePendingBooking({
        trip_id: trip_id ? String(trip_id) : null,
        user_id: String(user_id),
        place_id: item.place_id,
        booking_type: item.booking_type,
        booking_date: new Date(booking_date),
        quantity: item.quantity,
        total_amount: roundAmount(item.unit_price * item.quantity),
        payment_status: 'PENDING',
        razorpay_order_id: razorpayOrderId,
        qr_ticket_code: null,
      });
      records.push(record);
    }

    return res.status(201).json({
      booking_id: records[0].id,
      booking_ids: records.map((record) => record.id),
      razorpay_order_id: razorpayOrderId,
      total_amount: totalAmount,
      currency: 'INR',
      key_id: keyId || 'demo',
      sandbox,
    });
  } catch (error) {
    console.error('createBookingOrder failed:', error);
    return res.status(500).json({ message: error.message || 'Could not create booking order' });
  }
}

async function verifyBookingPayment(req, res) {
  try {
    const {
      booking_id,
      booking_ids,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      sandbox,
    } = req.body;

    const ids = Array.isArray(booking_ids) && booking_ids.length
      ? booking_ids
      : booking_id ? [booking_id] : [];
    if (!ids.length) {
      return res.status(400).json({ message: 'booking_id is required' });
    }

    if (!sandbox) {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: 'Razorpay payment details are required' });
      }
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret) {
        return res.status(503).json({ message: 'Razorpay secret is not configured' });
      }
      const expected = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest();
      const received = Buffer.from(razorpay_signature, 'hex');
      if (
        received.length !== expected.length ||
        !crypto.timingSafeEqual(received, expected)
      ) {
        return res.status(400).json({ message: 'Invalid Razorpay payment signature' });
      }
    }

    let confirmed;
    for (const id of ids) {
      confirmed = await updatePaidBooking(id);
    }
    return res.json({
      confirmed: true,
      ...confirmed,
      sandbox: Boolean(sandbox),
    });
  } catch (error) {
    console.error('verifyBookingPayment failed:', error);
    return res.status(500).json({ message: error.message || 'Could not verify booking payment' });
  }
}

async function getUserBookings(req, res) {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }
    const bookings = await findUserBookings(userId);
    return res.json(bookings);
  } catch (error) {
    console.error('getUserBookings failed:', error);
    return res.status(500).json({ message: 'Could not fetch user bookings' });
  }
}

module.exports = {
  createBookingOrder,
  verifyBookingPayment,
  getUserBookings,
};
