import re
from typing import List, Dict, Any
from app.embeddings.embedder import VectorEmbedder

class HybridSearchEngine:
    RRF_K = 60  # Standard Reciprocal Rank Fusion constant

    @staticmethod
    def search(
        query: str, 
        chunks: List[Dict[str, Any]], 
        top_k: int = 5,
        threshold: float = 0.20
    ) -> Dict[str, Any]:
        """
        Executes multi-stage hybrid retrieval fusing dense cosine vector similarity
        and lexical matching via Reciprocal Rank Fusion (RRF).
        """
        if not chunks:
            return {"results": [], "hasSufficientEvidence": False, "maxScore": 0.0}

        query_vec = VectorEmbedder.embed_text(query)
        query_words = set(re.findall(r"\w+", query.lower()))

        # 1. Dense Vector Scoring
        dense_scored = []
        for c in chunks:
            emb = c.get("embedding")
            if not emb:
                emb = VectorEmbedder.embed_text(c.get("text", ""))
                c["embedding"] = emb
            sim = VectorEmbedder.cosine_similarity(query_vec, emb)
            dense_scored.append((c, sim))
        
        # Sort by dense similarity descending
        dense_scored.sort(key=lambda x: x[1], reverse=True)

        # 2. Lexical Scoring (Exact terms + Section heading boost)
        lexical_scored = []
        has_direct_lexical_hit = False
        for c in chunks:
            text_lower = c.get("text", "").lower()
            heading_lower = c.get("sectionHeading", "").lower()
            
            matches = sum(1 for w in query_words if w in text_lower)
            heading_matches = sum(2 for w in query_words if w in heading_lower)
            
            if matches > 0:
                has_direct_lexical_hit = True

            total_lexical_score = (matches + heading_matches) / max(len(query_words), 1)
            lexical_scored.append((c, total_lexical_score))

        # Sort by lexical score descending
        lexical_scored.sort(key=lambda x: x[1], reverse=True)

        # 3. Reciprocal Rank Fusion (RRF)
        dense_rank_map = {item[0]["ordinal"]: rank + 1 for rank, item in enumerate(dense_scored)}
        lex_rank_map = {item[0]["ordinal"]: rank + 1 for rank, item in enumerate(lexical_scored)}

        combined_scored = []
        for c in chunks:
            ord_id = c["ordinal"]
            r_dense = dense_rank_map.get(ord_id, 999)
            r_lex = lex_rank_map.get(ord_id, 999)

            rrf_score = (1.0 / (HybridSearchEngine.RRF_K + r_dense)) + (1.0 / (HybridSearchEngine.RRF_K + r_lex))
            # Also maintain raw cosine similarity
            cosine_score = next(item[1] for item in dense_scored if item[0]["ordinal"] == ord_id)

            combined_scored.append({
                "chunk": c,
                "rrfScore": round(rrf_score, 6),
                "cosineScore": round(cosine_score, 4)
            })

        combined_scored.sort(key=lambda x: x["rrfScore"], reverse=True)
        top_candidates = combined_scored[:top_k]

        max_similarity = top_candidates[0]["cosineScore"] if top_candidates else 0.0
        has_sufficient_evidence = (max_similarity >= threshold) or has_direct_lexical_hit

        results = []
        for item in top_candidates:
            c = item["chunk"]
            results.append({
                "chunkId": c.get("id", str(c.get("ordinal", 0))),
                "ordinal": c.get("ordinal"),
                "sectionHeading": c.get("sectionHeading"),
                "pageStart": c.get("pageStart"),
                "pageEnd": c.get("pageEnd"),
                "text": c.get("text"),
                "rrfScore": item["rrfScore"],
                "similarityScore": item["cosineScore"]
            })

        return {
            "results": results,
            "hasSufficientEvidence": has_sufficient_evidence,
            "maxScore": max_similarity
        }
