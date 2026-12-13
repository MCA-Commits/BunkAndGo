import trips from './modules/trips/trips.routes.js';
import bookings from './modules/bookings/booking.routes.js';
import { optionalAuth } from './modules/auth/auth.middleware.js';
import cors from 'cors';
import express from 'express';
import { authRouter } from './modules/auth/index.js';
import { adminPlacesRouter, destinationsRouter } from './modules/destinations/index.js';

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

  app.use('/api/trips', optionalAuth, trips);
  app.use('/api/bookings', bookings);
  app.use('/api/auth', authRouter);
  app.use('/api/destinations', destinationsRouter);
  app.use('/api/admin/places', adminPlacesRouter);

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
