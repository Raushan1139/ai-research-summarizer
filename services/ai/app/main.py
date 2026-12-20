import os
import shutil
import tempfile
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.core.config import settings
from app.ingestion.parser import ScientificPaperParser
from app.chunking.chunker import SectionAwareChunker
from app.embeddings.embedder import VectorEmbedder
from app.retrieval.hybrid_search import HybridSearchEngine
from app.summarization.hierarchical import HierarchicalSummarizer
from app.verification.citations import CitationVerifier
from app.study.explainer import StudyModeExplainer
from app.research.gap_analyzer import ResearchGapAnalyzer

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Inference and NLP engine for PaperMind AI, supporting PDF layout parsing, hybrid vector retrieval, and citation verification."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Models
class ChunkRequest(BaseModel):
    sections: List[Dict[str, Any]]
    targetTokens: int = 500
    overlapTokens: int = 80

class EmbedRequest(BaseModel):
    texts: List[str]

class RetrieveRequest(BaseModel):
    query: str
    chunks: List[Dict[str, Any]]
    topK: int = 5
    threshold: float = 0.55

class SummarizeRequest(BaseModel):
    paperData: Dict[str, Any]

class VerifyCitationRequest(BaseModel):
    quote: str
    chunkText: str
    pageNumber: int
    sectionHeading: str = ""

class StudyModeRequest(BaseModel):
    title: str = "Transformer Architecture"
    equation: str = "scaled_dot_product"

class GapAnalysisRequest(BaseModel):
    papers: List[Dict[str, Any]]

# Endpoints
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "embeddingDimensions": settings.EMBEDDING_DIMENSION
    }

@app.post("/api/v1/ingest")
async def ingest_pdf(file: UploadFile = File(...)):
    """
    Parses an uploaded scientific PDF into structured metadata, pages, and sections.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF documents are supported.")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        parsed_data = ScientificPaperParser.parse_pdf(tmp_path)
        return {
            "success": True,
            "filename": file.filename,
            "data": parsed_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse PDF: {str(e)}")
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

@app.post("/api/v1/chunk")
def chunk_sections(req: ChunkRequest):
    """
    Splits structured sections into bounded, overlapping chunks with heading anchors.
    """
    chunks = SectionAwareChunker.chunk_paper(
        sections=req.sections,
        target_tokens=req.targetTokens,
        overlap_tokens=req.overlapTokens
    )
    return {"chunks": chunks, "totalChunks": len(chunks)}

@app.post("/api/v1/embed")
def generate_embeddings(req: EmbedRequest):
    """
    Computes dense vector representations for passages or search queries.
    """
    embeddings = [VectorEmbedder.embed_text(t) for t in req.texts]
    return {
        "embeddings": embeddings,
        "dimensions": VectorEmbedder.DIMENSIONS
    }

@app.post("/api/v1/retrieve")
def hybrid_retrieval(req: RetrieveRequest):
    """
    Executes hybrid RRF search combining dense embeddings with lexical signals.
    """
    search_res = HybridSearchEngine.search(
        query=req.query,
        chunks=req.chunks,
        top_k=req.topK,
        threshold=req.threshold
    )
    return search_res

@app.post("/api/v1/summarize")
def summarize_paper(req: SummarizeRequest):
    """
    Hierarchically synthesizes executive, methodological, and limitation summaries.
    """
    summary = HierarchicalSummarizer.summarize(req.paperData)
    return {"summary": summary}

@app.post("/api/v1/verify")
def verify_citation(req: VerifyCitationRequest):
    """
    Validates that a cited quotation exists in the referenced chunk text span.
    """
    result = CitationVerifier.verify_citation(
        quote_or_span=req.quote,
        chunk_text=req.chunkText,
        page_number=req.pageNumber,
        section_heading=req.sectionHeading
    )
    return result

@app.post("/api/v1/study-mode")
def study_mode(req: StudyModeRequest):
    """
    Generates step-by-step equation walkthroughs and viva defense questions.
    """
    equation_explanation = StudyModeExplainer.explain_equation(req.equation)
    viva_cards = StudyModeExplainer.generate_viva_cards(req.title)
    return {
        "equation": equation_explanation,
        "vivaQuestions": viva_cards
    }

@app.post("/api/v1/gap-analysis")
def gap_analysis(req: GapAnalysisRequest):
    """
    Synthesizes research gap hypotheses across multiple papers.
    """
    gaps = ResearchGapAnalyzer.analyze_literature_gaps(req.papers)
    return {"gaps": gaps}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
