"""OCR check on a real scanned page (grade 6 math book, page 16).

The PDF has no text layer, so /extract-pdf must use OCR.
These words broke with PaddleOCR (for example "cộng" came out as "cng").
"""

import shutil
from pathlib import Path

import fitz
import pytest

import main

BOOK = Path(__file__).resolve().parents[2] / "backend/chunks/sach-giao-khoa-toan-6-tap-1.pdf"
PAGE_16 = 15  # 0-based

pytestmark = pytest.mark.skipif(shutil.which("tesseract") is None, reason="tesseract is not installed")


def test_scanned_book_has_no_text_layer_so_ocr_is_used():
    doc = fitz.open(BOOK)
    try:
        assert main.pdf_needs_ocr(doc, [PAGE_16])
    finally:
        doc.close()


def test_ocr_keeps_vietnamese_diacritics():
    pages = main.ocr_pdf(str(BOOK), [PAGE_16])
    assert [page["page"] for page in pages] == [PAGE_16 + 1]
    text = "\n\n".join(page["text"] for page in pages)

    for phrase in [
        "Phép cộng và phép nhân các số tự nhiên",
        "có tính chất gì giống nhau",
        "Tổng và tích hai số tự nhiên",
        "thừa số",
        "Điền vào chỗ trống",
    ]:
        assert phrase in text, f"missing {phrase!r}"
