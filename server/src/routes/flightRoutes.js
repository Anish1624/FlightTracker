import { Router } from 'express';
import {
  getHealth,
  getFlightByNumber,
  getFlightsByRoute,
  getInboundAircraft,
} from '../controllers/flightController.js';

const router = Router();

router.get('/health', getHealth);
router.get('/flights/number', getFlightByNumber);
router.get('/flights/route', getFlightsByRoute);
router.get('/flights/inbound', getInboundAircraft);

export default router;
