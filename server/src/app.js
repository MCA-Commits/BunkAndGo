import { createRequire } from 'node:module';
import cors from 'cors';
import express from 'express';
import { authRouter, optionalAuth } from './modules/auth/index.js';
import { adminPlacesRouter, destinationRoutes } from './modules/destinations/index.js';
import tripsRouter from './modules/trips/trips.routes.js';

const require = createRequire(import.meta.url);
const bookingRouter = require('./modules/bookings/booking.routes.js');

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || true,
      credentials: true,
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'bunkandgo-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/destinations', destinationRoutes);
  app.use('/api/admin/places', adminPlacesRouter);
  app.use('/api/trips', optionalAuth, tripsRouter);
  app.use('/api/bookings', optionalAuth, bookingRouter);

  app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
  });

  app.use((err, _req, res, _next) => {
    const status = err.statusCode || 500;
    const message = err.message || 'Internal server error';
    res.status(status).json({ message });
  });

  return app;
}
