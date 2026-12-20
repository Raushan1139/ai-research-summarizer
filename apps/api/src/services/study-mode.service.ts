import { AIServiceClient } from './ai-client.js';

export class StudyModeService {
  static async getStudyMaterials(title: string, equation = "scaled_dot_product") {
    return await AIServiceClient.getStudyMode(title, equation);
  }
}
