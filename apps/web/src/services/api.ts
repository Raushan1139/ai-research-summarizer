const API_BASE = '/api/v1';

export interface Paper {
  _id: string;
  title: string;
  authors: string[];
  pageCount: number;
  status: string;
  abstract?: string;
  sections?: Array<{
    heading: string;
    sectionType?: string;
    ordinal: number;
    pageStart: number;
    pageEnd: number;
    content: string;
  }>;
  summaries?: Array<{
    summaryType: string;
    contentJson: any;
    modelProvider: string;
    modelName: string;
  }>;
  createdAt: string;
}

export interface Citation {
  chunkId: string;
  pageNumber: number;
  sectionHeading?: string;
  quotedText: string;
  confidenceScore: number;
}

export const api = {
  async getPapers(): Promise<Paper[]> {
    const res = await fetch(`${API_BASE}/papers`);
    if (!res.ok) throw new Error('Failed to fetch papers');
    const data = await res.json();
    return data.papers || [];
  },

  async getPaper(id: string): Promise<Paper> {
    const res = await fetch(`${API_BASE}/papers/${id}`);
    if (!res.ok) throw new Error('Failed to fetch paper details');
    const data = await res.json();
    return data.paper;
  },

  async uploadPaper(file: File): Promise<Paper> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/papers`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to upload paper');
    }
    const data = await res.json();
    return data.paper;
  },

  async askQuestion(paperId: string, question: string, modelMode = 'auto'): Promise<{
    answer: string;
    citations: Citation[];
    status: string;
    model: any;
  }> {
    const res = await fetch(`${API_BASE}/chat/${paperId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, modelMode })
    });
    if (!res.ok) throw new Error('Failed to execute grounded question answering');
    return await res.json();
  },

  async comparePapers(paperIds: string[]): Promise<any> {
    const res = await fetch(`${API_BASE}/comparisons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paperIds })
    });
    if (!res.ok) throw new Error('Failed to generate comparison matrix');
    const data = await res.json();
    return data.report;
  },

  async getLiteratureGaps(paperIds: string[]): Promise<any[]> {
    const res = await fetch(`${API_BASE}/research/gap-analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paperIds })
    });
    if (!res.ok) throw new Error('Failed to run gap analysis');
    const data = await res.json();
    return data.gaps || [];
  },

  async getStudyMaterials(title: string, equation = 'scaled_dot_product'): Promise<any> {
    const res = await fetch(`${API_BASE}/research/study-mode?title=${encodeURIComponent(title)}&equation=${encodeURIComponent(equation)}`);
    if (!res.ok) throw new Error('Failed to fetch study mode');
    return await res.json();
  }
};
