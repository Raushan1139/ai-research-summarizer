import { Request, Response } from 'express';
import { PaperService } from '../services/paper.service.js';

export class PaperController {
  static async uploadPaper(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No PDF file was provided in the upload request." });
      }

      const paper = await PaperService.uploadAndProcessPaper(req.file);
      return res.status(201).json({
        message: "Paper uploaded and analyzed successfully.",
        paper
      });
    } catch (err: any) {
      console.error("[PaperController] Error uploading paper:", err);
      return res.status(500).json({ error: err.message || "Failed to process paper" });
    }
  }

  static async listPapers(req: Request, res: Response) {
    try {
      const papers = await PaperService.listPapers();
      return res.json({ papers, total: papers.length });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async getPaper(req: Request, res: Response) {
    try {
      const paper = await PaperService.getPaperById(req.params.id);
      if (!paper) {
        return res.status(404).json({ error: "Paper not found." });
      }
      return res.json({ paper });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async getChunks(req: Request, res: Response) {
    try {
      const chunks = await PaperService.getPaperChunks(req.params.id);
      return res.json({ chunks, total: chunks.length });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async deletePaper(req: Request, res: Response) {
    try {
      await PaperService.deletePaper(req.params.id);
      return res.json({ message: "Paper deleted successfully." });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
