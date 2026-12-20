import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller.js';

const router = Router();

router.post('/:paperId', ChatController.askQuestion);

export default router;
