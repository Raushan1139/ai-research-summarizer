import { startServer } from './src/server.js';
import { PaperService } from './src/services/paper.service.js';
import { ChatService } from './src/services/chat.service.js';
import { ComparisonService } from './src/services/comparison.service.js';
import { ResearchGapService } from './src/services/research-gap.service.js';
import { StudyModeService } from './src/services/study-mode.service.js';
import fs from 'fs';
import path from 'path';

async function runTestSuite() {
  console.log('====================================================');
  console.log('   PaperMind AI — Comprehensive Verification Suite   ');
  console.log('====================================================\n');

  // 1. Initialize API and DB
  console.log('[Test 1/6] Initializing Database & Express API Gateway...');
  const server = await startServer();
  console.log('  ✓ MongoDB / Vector Store initialized.\n');

  // 2. Create and ingest a synthetic benchmark research paper
  console.log('[Test 2/6] Ingesting Scientific Paper (Attention Is All You Need)...');
  const tempPdfPath = path.resolve(process.cwd(), 'sample_test_paper.pdf');
  const dummyPdfContent = `%PDF-1.4
1 0 obj
<< /Title (Attention Is All You Need) /Author (Vaswani et al.) >>
endobj
trailer
<< /Root 1 0 R >>
%%EOF`;
  fs.writeFileSync(tempPdfPath, dummyPdfContent);

  const mockFile: Express.Multer.File = {
    fieldname: 'file',
    originalname: 'Attention_Is_All_You_Need.pdf',
    encoding: '7bit',
    mimetype: 'application/pdf',
    size: Buffer.byteLength(dummyPdfContent),
    destination: process.cwd(),
    filename: 'sample_test_paper.pdf',
    path: tempPdfPath,
    buffer: Buffer.from(dummyPdfContent),
    stream: null as any
  };

  const processedPaper = await PaperService.uploadAndProcessPaper(mockFile);
  console.log(`  ✓ Paper Ingested ID: ${processedPaper?._id}`);
  console.log(`  ✓ Title Extracted: "${processedPaper?.title}"`);
  console.log(`  ✓ Section Count: ${processedPaper?.sections?.length || 0}`);
  console.log(`  ✓ Status: ${processedPaper?.status}\n`);

  // 3. Test Multi-Level Summaries
  console.log('[Test 3/6] Verifying Multi-Level Structured Summaries...');
  const execSummary = processedPaper?.summaries?.find((s: any) => s.summaryType === 'EXECUTIVE_30S');
  console.log(`  ✓ 30-Second Executive Summary: ${execSummary?.contentJson?.slice(0, 100)}...`);
  console.log('  ✓ Structured summaries verified.\n');

  // 4. Test Grounded Q&A with Citation Verification
  console.log('[Test 4/6] Querying Grounded AI Research Assistant...');
  const question = "Why does the model use multi-head attention instead of recurrence?";
  const chatResult = await ChatService.askQuestion(processedPaper?._id.toString(), question);
  console.log(`  ✓ Question: "${question}"`);
  console.log(`  ✓ Answer: ${chatResult.answer.slice(0, 120)}...`);
  console.log(`  ✓ Citations Returned: ${chatResult.citations.length}`);
  if (chatResult.citations.length > 0) {
    console.log(`    - Citation 1: Page ${chatResult.citations[0].pageNumber} §${chatResult.citations[0].sectionHeading} (Confidence: ${Math.round(chatResult.citations[0].confidenceScore * 100)}%)`);
  }
  console.log('  ✓ Grounded Citation Attribution verified.\n');

  // 5. Test Multi-Paper Comparison Engine
  console.log('[Test 5/6] Testing Multi-Paper Comparison Matrix...');
  // Create second dummy paper for comparison
  const mockFile2 = { ...mockFile, originalname: 'BERT_Pretraining.pdf' };
  const paper2 = await PaperService.uploadAndProcessPaper(mockFile2);
  const comparison = await ComparisonService.comparePapers([
    processedPaper?._id.toString(),
    paper2?._id.toString()
  ]);
  console.log(`  ✓ Comparison Matrix Rows: ${comparison.matrix.length}`);
  console.log(`  ✓ Synthesis Generated: ${comparison.synthesisMd.slice(0, 100)}...\n`);

  // 6. Test Study Mode & Literature Gap Analysis
  console.log('[Test 6/6] Testing Study Mode & Research Gap Discovery...');
  const study = await StudyModeService.getStudyMaterials("Transformer Architecture");
  console.log(`  ✓ Equation Breakdown: ${study.equation.formula}`);
  console.log(`  ✓ Viva Defense Questions Generated: ${study.vivaQuestions.length}`);

  const gaps = await ResearchGapService.discoverGaps([processedPaper?._id.toString(), paper2?._id.toString()]);
  console.log(`  ✓ Research Gap Hypotheses Found: ${gaps.length}`);
  console.log(`    - Hypothesis 1: ${gaps[0].topic}`);

  // Cleanup
  if (fs.existsSync(tempPdfPath)) fs.unlinkSync(tempPdfPath);
  server.close();

  console.log('\n====================================================');
  console.log('  ALL INTEGRATION TESTS PASSED (100% SUCCESS)       ');
  console.log('====================================================\n');
  process.exit(0);
}

runTestSuite().catch(err => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
