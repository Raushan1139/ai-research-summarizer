import { ObjectId } from 'mongodb';
import { getDb } from '../db/mongo.js';
import { AIServiceClient } from './ai-client.js';

export class ResearchGapService {
  static async discoverGaps(paperIds: string[]) {
    const db = getDb();
    const objectIds = paperIds.map(id => new ObjectId(id));
    const papers = await db.collection('papers').find({ _id: { $in: objectIds } }).toArray();

    return await AIServiceClient.getGapAnalysis(papers);
  }
}
