import difflib
from typing import List, Dict, Any

class CitationVerifier:
    @staticmethod
    def verify_citation(
        quote_or_span: str, 
        chunk_text: str, 
        page_number: int,
        section_heading: str = ""
    ) -> Dict[str, Any]:
        """
        Verifies that a model-claimed quotation or evidentiary support exists 
        inside the cited chunk text with quantifiable character-level precision.
        """
        quote_clean = " ".join(quote_or_span.strip().lower().split())
        chunk_clean = " ".join(chunk_text.strip().lower().split())

        if not quote_clean or not chunk_clean:
            return {
                "isVerified": False,
                "confidence": 0.0,
                "matchedSpan": "",
                "pageNumber": page_number,
                "sectionHeading": section_heading
            }

        # 1. Exact substring match check
        if quote_clean in chunk_clean:
            return {
                "isVerified": True,
                "confidence": 1.0,
                "matchedSpan": quote_or_span,
                "pageNumber": page_number,
                "sectionHeading": section_heading
            }

        # 2. SequenceMatcher fuzzy similarity
        matcher = difflib.SequenceMatcher(None, quote_clean, chunk_clean)
        match = matcher.find_longest_match(0, len(quote_clean), 0, len(chunk_clean))
        
        longest_match_len = match.size
        ratio = matcher.quick_ratio()
        
        # If the longest matched substring covers > 70% of the quote
        coverage = longest_match_len / len(quote_clean) if len(quote_clean) > 0 else 0.0
        is_verified = coverage >= 0.70 or ratio >= 0.80

        confidence = round(max(coverage, ratio), 4)

        return {
            "isVerified": is_verified,
            "confidence": confidence,
            "matchedSpan": chunk_text[match.b : match.b + match.size] if longest_match_len > 10 else quote_or_span,
            "pageNumber": page_number,
            "sectionHeading": section_heading
        }
