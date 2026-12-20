import { Request, Response } from 'express';
import { ComparisonService } from '../services/comparison.service.js';

export class ComparisonController {
  static async createComparison(req: Request, res: Response) {
    try {
      const { paperIds } = req.body;
      if (!Array.isArray(paperIds) || paperIds.length < 2) {
        return res.status(400).json({ error: "At least two paper IDs are required for comparative matrix generation." });
      }

      const report = await ComparisonService.comparePapers(paperIds);
      return res.status(201).json({ report });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
