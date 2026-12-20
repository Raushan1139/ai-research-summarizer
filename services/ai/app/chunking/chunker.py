import re
from typing import List, Dict, Any

class SectionAwareChunker:
    @staticmethod
    def chunk_paper(
        sections: List[Dict[str, Any]], 
        target_tokens: int = 500, 
        overlap_tokens: int = 80
    ) -> List[Dict[str, Any]]:
        """
        Recursively splits sections into bounded, overlapping chunks
        while strictly preserving section heading context and page mapping.
        """
        all_chunks: List[Dict[str, Any]] = []
        global_ordinal = 0

        for sec in sections:
            heading = sec.get("heading", "Section")
            content = sec.get("content", "").strip()
            page_start = sec.get("pageStart", 1)
            page_end = sec.get("pageEnd", 1)

            if not content:
                continue

            # Split into natural paragraph blocks
            paragraphs = re.split(r"\n\s*\n", content)
            current_chunk_words: List[str] = []
            current_tokens = 0

            for para in paragraphs:
                para_words = para.split()
                if not para_words:
                    continue
                
                # Approximate 1 token ~= 0.75 words, so word_count ~= tokens * 0.75
                para_estimated_tokens = int(len(para_words) * 1.33)

                if current_tokens + para_estimated_tokens <= target_tokens:
                    current_chunk_words.extend(para_words)
                    current_tokens += para_estimated_tokens
                else:
                    if current_chunk_words:
                        chunk_text = " ".join(current_chunk_words)
                        all_chunks.append({
                            "ordinal": global_ordinal,
                            "sectionHeading": heading,
                            "pageStart": page_start,
                            "pageEnd": page_end,
                            "tokenCount": current_tokens,
                            "text": chunk_text
                        })
                        global_ordinal += 1

                        # Carry over overlap
                        overlap_word_count = int(overlap_tokens * 0.75)
                        current_chunk_words = current_chunk_words[-overlap_word_count:] if len(current_chunk_words) > overlap_word_count else []
                        current_tokens = int(len(current_chunk_words) * 1.33)

                    current_chunk_words.extend(para_words)
                    current_tokens += para_estimated_tokens

            # Flush remaining words in section
            if current_chunk_words:
                chunk_text = " ".join(current_chunk_words)
                all_chunks.append({
                    "ordinal": global_ordinal,
                    "sectionHeading": heading,
                    "pageStart": page_start,
                    "pageEnd": page_end,
                    "tokenCount": current_tokens,
                    "text": chunk_text
                })
                global_ordinal += 1

        return all_chunks
