import pytest
from app.embeddings.embedder import VectorEmbedder
from app.chunking.chunker import SectionAwareChunker
from app.retrieval.hybrid_search import HybridSearchEngine
from app.verification.citations import CitationVerifier
from app.study.explainer import StudyModeExplainer

def test_embedder_normalization():
    vec = VectorEmbedder.embed_text("Self-attention mechanisms in sequence modeling")
    assert len(vec) == 384
    # Check L2 unit length
    magnitude = sum(x * x for x in vec) ** 0.5
    assert abs(magnitude - 1.0) < 0.01

def test_chunker_bounds():
    sections = [
        {
            "heading": "Introduction",
            "sectionType": "INTRODUCTION",
            "pageStart": 1,
            "pageEnd": 2,
            "content": "Paragraph 1 detailing research motivations. " * 30 + "\n\n" + "Paragraph 2 discussing prior limitations. " * 30
        }
    ]
    chunks = SectionAwareChunker.chunk_paper(sections, target_tokens=200, overlap_tokens=40)
    assert len(chunks) >= 2
    assert chunks[0]["sectionHeading"] == "Introduction"
    assert chunks[0]["pageStart"] == 1

def test_hybrid_search_rrf():
    chunks = [
        {"ordinal": 0, "sectionHeading": "Abstract", "pageStart": 1, "pageEnd": 1, "text": "We present the Transformer, an architecture based solely on attention mechanisms."},
        {"ordinal": 1, "sectionHeading": "Experiments", "pageStart": 7, "pageEnd": 8, "text": "Training was conducted on eight NVIDIA P100 GPUs using the WMT 2014 English-to-German dataset."}
    ]
    res = HybridSearchEngine.search("transformer attention", chunks, top_k=2)
    assert len(res["results"]) == 2
    assert res["hasSufficientEvidence"] is True
    # The first result should be the transformer chunk
    assert res["results"][0]["ordinal"] == 0

def test_citation_verifier_exact():
    chunk = "Multi-head attention allows the model to jointly attend to information from different representation subspaces."
    quote = "jointly attend to information from different representation subspaces"
    res = CitationVerifier.verify_citation(quote, chunk, page_number=4, section_heading="3.2")
    assert res["isVerified"] is True
    assert res["confidence"] == 1.0

def test_study_mode():
    eq = StudyModeExplainer.explain_equation("scaled_dot_product")
    assert "formula" in eq
    assert len(eq["components"]) > 0
