import { ObjectId } from 'mongodb';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getDb } from '../db/mongo.js';
import { AIServiceClient } from './ai-client.js';
import { config } from '../config/index.js';

export class PaperService {
  static async uploadAndProcessPaper(
    file: Express.Multer.File,
    ownerId: string = '000000000000000000000001'
  ) {
    const db = getDb();
    const papersCol = db.collection('papers');
    const chunksCol = db.collection('chunks');

    // Compute file hash
    const fileBuffer = fs.readFileSync(file.path);
    const contentHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const paperId = new ObjectId();
    const newPaper = {
      _id: paperId,
      ownerId: new ObjectId(ownerId),
      title: file.originalname.replace(/\.pdf$/i, '').replace(/[-_]/g, ' '),
      authors: [],
      storageKey: file.path,
      contentHash,
      fileSizeBytes: file.size,
      pageCount: 0,
      status: 'EXTRACTING',
      sections: [],
      summaries: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await papersCol.insertOne(newPaper);

    // Asynchronous or direct pipeline processing
    try {
      // 1. Ingest & extract layout via PyMuPDF
      const parsedData = await AIServiceClient.ingestPdf(file.path, file.originalname);

      await papersCol.updateOne(
        { _id: paperId },
        {
          $set: {
            title: parsedData.title || newPaper.title,
            authors: parsedData.authors || [],
            pageCount: parsedData.pageCount || 1,
            abstract: parsedData.abstract,
            sections: parsedData.sections || [],
            status: 'EMBEDDING',
            updatedAt: new Date()
          }
        }
      );

      // 2. Section-aware token chunking
      const rawChunks = await AIServiceClient.chunkSections(parsedData.sections || []);

      // 3. Dense embeddings generation
      const chunkTexts = rawChunks.map((c: any) => c.text);
      const embeddings = await AIServiceClient.embedTexts(chunkTexts);

      const dbChunks = rawChunks.map((c: any, idx: number) => ({
        _id: new ObjectId(),
        paperId: paperId,
        sectionHeading: c.sectionHeading,
        ordinal: c.ordinal ?? idx,
        text: c.text,
        tokenCount: c.tokenCount || 400,
        pageStart: c.pageStart || 1,
        pageEnd: c.pageEnd || 1,
        embedding: embeddings[idx] || [],
        createdAt: new Date()
      }));

      if (dbChunks.length > 0) {
        await chunksCol.insertMany(dbChunks);
      }

      // 4. Hierarchical Multi-Level Summaries
      await papersCol.updateOne({ _id: paperId }, { $set: { status: 'SUMMARIZING' } });
      const summaryResult = await AIServiceClient.summarizePaper(parsedData);

      const summaries = [
        {
          summaryType: 'EXECUTIVE_30S',
          contentJson: summaryResult.executiveSummary30s,
          modelProvider: 'PaperMind-NLP',
          modelName: 'Hierarchical-Extractor',
          promptVersion: 'v1.0',
          createdAt: new Date()
        },
        {
          summaryType: 'PROBLEM_CONTRIBUTIONS',
          contentJson: JSON.stringify(summaryResult.keyContributions),
          modelProvider: 'PaperMind-NLP',
          modelName: 'Hierarchical-Extractor',
          promptVersion: 'v1.0',
          createdAt: new Date()
        },
        {
          summaryType: 'METHODOLOGY_EVALUATION',
          contentJson: JSON.stringify(summaryResult.methodology),
          modelProvider: 'PaperMind-NLP',
          modelName: 'Hierarchical-Extractor',
          promptVersion: 'v1.0',
          createdAt: new Date()
        },
        {
          summaryType: 'LIMITATIONS_FUTURE_WORK',
          contentJson: JSON.stringify(summaryResult.limitations),
          modelProvider: 'PaperMind-NLP',
          modelName: 'Hierarchical-Extractor',
          promptVersion: 'v1.0',
          createdAt: new Date()
        }
      ];

      // Mark Paper as Completed
      await papersCol.updateOne(
        { _id: paperId },
        {
          $set: {
            status: 'COMPLETED',
            summaries,
            updatedAt: new Date()
          }
        }
      );

      const completedPaper = await papersCol.findOne({ _id: paperId });
      return completedPaper;
    } catch (err: any) {
      console.error(`[PaperService] Ingestion failed for ${paperId}:`, err);
      await papersCol.updateOne(
        { _id: paperId },
        {
          $set: {
            status: 'FAILED',
            statusError: err.message,
            updatedAt: new Date()
          }
        }
      );
      throw err;
    }
  }

  static async listPapers(ownerId?: string) {
    const db = getDb();
    const query: any = {};
    if (ownerId) query.ownerId = new ObjectId(ownerId);
    return await db.collection('papers').find(query).toArray();
  }

  static async getPaperById(paperId: string) {
    const db = getDb();
    return await db.collection('papers').findOne({ _id: new ObjectId(paperId) });
  }

  static async getPaperChunks(paperId: string) {
    const db = getDb();
    return await db.collection('chunks').find({ paperId: new ObjectId(paperId) }).toArray();
  }

  static async deletePaper(paperId: string) {
    const db = getDb();
    await db.collection('chunks').deleteOne({ paperId: new ObjectId(paperId) });
    return await db.collection('papers').deleteOne({ _id: new ObjectId(paperId) });
  }
}
