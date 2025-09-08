import { Router } from 'express';
import authRoutes from './auth.routes.js';
import studentRoutes from './students.routes.js';
import analyticsRoutes from './analytics.routes.js';
// Removed unused debug imports

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/analytics', analyticsRoutes);

// Debug users route removed

export default router;


