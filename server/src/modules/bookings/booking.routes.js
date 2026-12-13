const { Router } = require('express');
const {
  createBookingOrder,
  verifyBookingPayment,
  getUserBookings,
} = require('./booking.controller');

const router = Router();

router.post('/create-order', createBookingOrder);
router.post('/verify', verifyBookingPayment);
router.get('/user/:userId', getUserBookings);

module.exports = router;
