from __future__ import annotations
from pathlib import Path
from typing import Optional

from docx import Document
from pypdf import PdfReader


def extract_text_from_pdf(path: Path) -> str:
    reader = PdfReader(str(path))
    parts = []
    for page in reader.pages:
        text = page.extract_text() or ""
        if text.strip():
            parts.append(text)
    return "\n".join(parts).strip()


def extract_text_from_docx(path: Path) -> str:
    doc = Document(str(path))
    parts = []
    for p in doc.paragraphs:
        if p.text and p.text.strip():
            parts.append(p.text.strip())
    return "\n".join(parts).strip()


def extract_text_from_txt(path: Path) -> str:
    return path.read_text(encoding="utf-8").strip()


def extract_resume_text(file_path: str) -> str:
    """
    Supports: .pdf, .docx, .txt
    """
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    ext = path.suffix.lower()
    if ext == ".pdf":
        text = extract_text_from_pdf(path)
    elif ext == ".docx":
        text = extract_text_from_docx(path)
    elif ext == ".txt":
        text = extract_text_from_txt(path)
    else:
        raise ValueError("Unsupported file type. Use .pdf, .docx, or .txt")

    if not text or len(text) < 50:
        # Heuristic: many PDFs extract poorly if they're scanned images
        raise ValueError(
            "Could not extract enough text. If this is a scanned PDF, export it as text-based PDF or DOCX."
        )

    return text
