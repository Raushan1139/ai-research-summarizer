import { Router } from 'express';
import { ResearchController } from '../controllers/research.controller.js';

const router = Router();

router.post('/gap-analysis', ResearchController.gapAnalysis);
router.get('/study-mode', ResearchController.studyMode);

export default router;
