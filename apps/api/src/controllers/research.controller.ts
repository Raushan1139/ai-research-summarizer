import { Request, Response } from 'express';
import { ResearchGapService } from '../services/research-gap.service.js';
import { StudyModeService } from '../services/study-mode.service.js';

export class ResearchController {
  static async gapAnalysis(req: Request, res: Response) {
    try {
      const { paperIds } = req.body;
      if (!Array.isArray(paperIds) || paperIds.length === 0) {
        return res.status(400).json({ error: "Paper IDs array is required for literature gap analysis." });
      }

      const gaps = await ResearchGapService.discoverGaps(paperIds);
      return res.json({ gaps });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async studyMode(req: Request, res: Response) {
    try {
      const { title, equation } = req.query;
      const materials = await StudyModeService.getStudyMaterials(
        String(title || "Attention Is All You Need"),
        String(equation || "scaled_dot_product")
      );
      return res.json(materials);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
