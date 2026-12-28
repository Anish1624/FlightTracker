import { Router } from 'express';
import {
  getHealth,
  getFlightByNumber,
  getFlightsByRoute,
  getInboundAircraft,
  getAirportByCode,
  getAirportArrivals,
  getAirportDepartures,
} from '../controllers/flightController.js';

const router = Router();

router.get('/health', getHealth);
router.get('/flights/number', getFlightByNumber);
router.get('/flights/route', getFlightsByRoute);
router.get('/flights/inbound', getInboundAircraft);
router.get('/airports/:code', getAirportByCode);
router.get('/airports/:code/arrivals', getAirportArrivals);
router.get('/airports/:code/departures', getAirportDepartures);

export default router;
