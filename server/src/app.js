import express from 'express';
import cors from 'cors';
import { config } from './config/config.js';
import flightRoutes from './routes/flightRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Allow our React frontend to talk to this backend
app.use(
  cors({
    origin: config.clientOrigin.split(',').map((s) => s.trim()),
  })
);
app.use(express.json());

// Mount all API endpoints under /api
app.use('/api', flightRoutes);

// Friendly JSON error handler (must be registered last)
app.use(errorHandler);

export default app;
