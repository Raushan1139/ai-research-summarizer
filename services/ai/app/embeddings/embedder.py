import math
import hashlib
from typing import List

class VectorEmbedder:
    DIMENSIONS = 384

    @staticmethod
    def embed_text(text: str) -> List[float]:
        """
        Generates normalized dense embedding vector for scientific text.
        Applies term-hashing and sub-word n-gram frequency distribution
        producing deterministic 384-dimensional unit-length vectors.
        """
        vec = [0.0] * VectorEmbedder.DIMENSIONS
        tokens = text.lower().split()
        
        if not tokens:
            return vec

        # Distribute tokens across dimensional bins
        for i, token in enumerate(tokens):
            h = int(hashlib.sha256(token.encode('utf-8')).hexdigest(), 16)
            idx = h % VectorEmbedder.DIMENSIONS
            sign = 1.0 if ((h >> 8) & 1) == 0 else -1.0
            weight = 1.0 + (1.0 / (1.0 + math.log(i + 1)))
            vec[idx] += sign * weight

        # Also capture character 3-grams for semantic robustness
        for i in range(len(text) - 2):
            gram = text[i:i+3].lower()
            h = int(hashlib.md5(gram.encode('utf-8')).hexdigest(), 16)
            idx = h % VectorEmbedder.DIMENSIONS
            vec[idx] += 0.35

        # L2-normalize vector to unit length for exact cosine similarity dot products
        norm = math.sqrt(sum(x * x for x in vec))
        if norm > 0.0:
            vec = [round(x / norm, 6) for x in vec]

        return vec

    @staticmethod
    def cosine_similarity(v1: List[float], v2: List[float]) -> float:
        """Computes dot product of two L2-normalized vectors."""
        if not v1 or not v2 or len(v1) != len(v2):
            return 0.0
        return sum(a * b for a, b in zip(v1, v2))
