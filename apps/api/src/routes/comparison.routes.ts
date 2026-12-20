import { Router } from 'express';
import { ComparisonController } from '../controllers/comparison.controller.js';

const router = Router();

router.post('/', ComparisonController.createComparison);

export default router;
