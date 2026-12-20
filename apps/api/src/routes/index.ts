import { Router } from 'express';
import paperRoutes from './paper.routes.js';
import chatRoutes from './chat.routes.js';
import comparisonRoutes from './comparison.routes.js';
import researchRoutes from './research.routes.js';

const router = Router();

router.use('/papers', paperRoutes);
router.use('/chat', chatRoutes);
router.use('/comparisons', comparisonRoutes);
router.use('/research', researchRoutes);

export default router;
