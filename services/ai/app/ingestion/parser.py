import fitz  # PyMuPDF
import re
from typing import List, Dict, Any, Optional

STANDARD_SECTIONS = [
    ("ABSTRACT", r"(?i)^(abstract|summary)"),
    ("INTRODUCTION", r"(?i)^(1\.?\s*introduction|introduction)"),
    ("RELATED_WORK", r"(?i)^(\d\.?\s*related\s+work|prior\s+work|background)"),
    ("METHODOLOGY", r"(?i)^(\d\.?\s*(methodology|method|model\s+architecture|proposed\s+approach|approach))"),
    ("EXPERIMENTS", r"(?i)^(\d\.?\s*(experiments|experimental\s+setup|evaluation))"),
    ("RESULTS", r"(?i)^(\d\.?\s*(results|findings|discussion))"),
    ("CONCLUSION", r"(?i)^(\d\.?\s*(conclusion|concluding\s+remarks|future\s+work))"),
    ("REFERENCES", r"(?i)^(references|bibliography)")
]

class ScientificPaperParser:
    @staticmethod
    def parse_pdf(file_path: str) -> Dict[str, Any]:
        """
        Parses a scientific research paper PDF using PyMuPDF.
        Extracts metadata, pages, font sizes, section boundaries, and raw text.
        """
        doc = fitz.open(file_path)
        page_count = len(doc)
        meta = doc.metadata or {}
        
        extracted_pages: List[Dict[str, Any]] = []
        raw_full_text = []
        headings: List[Dict[str, Any]] = []

        for page_num in range(page_count):
            page = doc[page_num]
            text = page.get_text("text")
            raw_full_text.append(text)
            
            # Extract detailed text blocks with font metrics for heading analysis
            blocks = page.get_text("dict").get("blocks", [])
            page_headings = []
            
            for b in blocks:
                if "lines" in b:
                    for line in b["lines"]:
                        for span in line.get("spans", []):
                            span_text = span.get("text", "").strip()
                            font_size = span.get("size", 10.0)
                            font_flags = span.get("flags", 0)  # bold/italic
                            bbox = span.get("bbox", [0, 0, 0, 0])
                            
                            # Detect likely section heading
                            if (font_size > 11.5 or font_flags & 2 != 0) and len(span_text) > 3 and len(span_text) < 80:
                                for sec_type, pattern in STANDARD_SECTIONS:
                                    if re.search(pattern, span_text):
                                        h_info = {
                                            "heading": span_text,
                                            "sectionType": sec_type,
                                            "page": page_num + 1,
                                            "fontSize": font_size,
                                            "bbox": bbox
                                        }
                                        page_headings.append(h_info)
                                        headings.append(h_info)
                                        break
            
            extracted_pages.append({
                "pageNumber": page_num + 1,
                "text": text,
                "headings": page_headings
            })

        # Assemble hierarchical sections
        sections = ScientificPaperParser._build_sections(extracted_pages, headings)
        
        # Detect or refine paper title
        title = meta.get("title")
        if not title or len(title.strip()) < 4 or title.lower().endswith(".pdf"):
            # Fallback to the largest text span on Page 1
            first_page_blocks = doc[0].get_text("dict").get("blocks", []) if page_count > 0 else []
            candidate_title = ""
            max_size = 0.0
            for b in first_page_blocks:
                if "lines" in b:
                    for line in b["lines"]:
                        line_text = " ".join([s.get("text", "") for s in line.get("spans", [])]).strip()
                        line_size = max([s.get("size", 0.0) for s in line.get("spans", [])] or [0.0])
                        if line_size > max_size and len(line_text) > 5 and len(line_text) < 160:
                            max_size = line_size
                            candidate_title = line_text
            title = candidate_title if candidate_title else "Untitled Research Document"

        doc.close()

        return {
            "title": title.strip(),
            "authors": [meta.get("author")] if meta.get("author") else [],
            "pageCount": page_count,
            "abstract": ScientificPaperParser._extract_abstract(sections, raw_full_text),
            "sections": sections,
            "pages": extracted_pages
        }

    @staticmethod
    def _build_sections(pages: List[Dict[str, Any]], headings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Segments full document text into structured sections bounded by detected headings.
        """
        if not headings:
            # Default sectioning if no explicit headings matched
            full_text = "\n\n".join([p["text"] for p in pages])
            return [{
                "heading": "Full Document",
                "sectionType": "GENERAL",
                "ordinal": 0,
                "pageStart": 1,
                "pageEnd": len(pages),
                "content": full_text
            }]

        sections = []
        for idx, h in enumerate(headings):
            start_page = h["page"]
            end_page = headings[idx + 1]["page"] if idx + 1 < len(headings) else len(pages)
            
            # Collate text between start_page and end_page
            section_text_pieces = []
            for p_num in range(start_page, end_page + 1):
                if p_num <= len(pages):
                    section_text_pieces.append(pages[p_num - 1]["text"])
            
            sections.append({
                "heading": h["heading"],
                "sectionType": h["sectionType"],
                "ordinal": idx,
                "pageStart": start_page,
                "pageEnd": end_page,
                "content": "\n".join(section_text_pieces)
            })

        return sections

    @staticmethod
    def _extract_abstract(sections: List[Dict[str, Any]], raw_pages: List[str]) -> str:
        for sec in sections:
            if sec.get("sectionType") == "ABSTRACT":
                # Clean up abstract text
                return sec.get("content", "")[:2000].strip()
        
        # Fallback: search Page 1 for Abstract
        if raw_pages:
            m = re.search(r"(?i)abstract[:\s\n]+([\s\S]{100,1500}?)(?=\n\s*(1\.?\s*introduction|1\s+[A-Z]|\n\n\n))", raw_pages[0])
            if m:
                return m.group(1).strip()
        return "Abstract could not be automatically delineated."
