import { Request, Response } from 'express';
import { ChatService } from '../services/chat.service.js';

export class ChatController {
  static async askQuestion(req: Request, res: Response) {
    try {
      const { paperId } = req.params;
      const { question, sessionId, modelMode, stream } = req.body;

      if (!question || typeof question !== 'string') {
        return res.status(400).json({ error: "A valid question string is required." });
      }

      if (stream) {
        return await ChatService.streamQuestion(res, paperId, question, modelMode);
      }

      const result = await ChatService.askQuestion(paperId, question, sessionId, modelMode);
      return res.json(result);
    } catch (err: any) {
      console.error("[ChatController] Error answering question:", err);
      return res.status(500).json({ error: err.message || "Failed to process chat query" });
    }
  }
}
