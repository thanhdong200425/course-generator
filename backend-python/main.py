import base64
import json
import os
import tempfile
import time
from pathlib import Path

import fitz
import pymupdf4llm
import pytesseract
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from PIL import Image

app = FastAPI()

# Scanned/image pages rarely have selectable text; below this avg → Tesseract OCR.
MIN_NATIVE_CHARS_PER_PAGE = 10

# Tesseract with the Vietnamese model "vie" from tessdata_fast (531 KB, Apache-2.0).
# The model file is in the repo, so Mac and VPS use the same model version.
# PaddleOCR (latin_PP-OCRv5_mobile_rec) was removed on 2026-12-15: its character
# list has no ộ, ố, ự, ủ, ... (45 of 67 Vietnamese lowercase letters are missing),
# so "phép cộng" came out as "phép cng". On 2 pages of the grade 6 math book it
# got 35% of words right; Tesseract "vie" got 96%.
TESSDATA_DIR = Path(__file__).resolve().parent / "tessdata"
OCR_LANG = "vie"
OCR_DPI = 300
# --psm 3: automatic page layout (columns, blocks), the Tesseract default.
OCR_CONFIG = f'--tessdata-dir "{TESSDATA_DIR}" --psm 3 --dpi {OCR_DPI}'


def _render_page_gray(page: fitz.Page) -> Image.Image:
    pix = page.get_pixmap(dpi=OCR_DPI, colorspace=fitz.csGRAY, alpha=False)
    return Image.frombytes("L", (pix.width, pix.height), pix.samples)


def ocr_pdf(pdf_path: str, page_list: list[int] | None) -> str:
    """OCR only the selected pages (0-based), one page at a time."""
    doc = fitz.open(pdf_path)
    try:
        indices = _page_indices(doc, page_list)
        parts: list[str] = []
        for done, index in enumerate(indices, start=1):
            started = time.monotonic()
            image = _render_page_gray(doc[index])
            try:
                text = pytesseract.image_to_string(image, lang=OCR_LANG, config=OCR_CONFIG)
            except pytesseract.TesseractNotFoundError as e:
                raise RuntimeError(
                    "Tesseract is not installed. Mac: brew install tesseract. "
                    "Ubuntu/Debian: apt install tesseract-ocr"
                ) from e
            text = text.strip()
            if text:
                parts.append(text)
            print(
                f"[ocr] page {index + 1} ({done}/{len(indices)}) "
                f"in {time.monotonic() - started:.1f}s",
                flush=True,
            )
        return "\n\n".join(parts)
    finally:
        doc.close()


def _page_indices(doc: fitz.Document, page_list: list[int] | None) -> list[int]:
    if page_list is not None:
        return [i for i in page_list if 0 <= i < len(doc)]
    return list(range(len(doc)))


def pdf_needs_ocr(doc: fitz.Document, page_list: list[int] | None) -> bool:
    indices = _page_indices(doc, page_list)
    if not indices:
        return True
    total_chars = sum(len(doc[i].get_text("text").strip()) for i in indices)
    return (total_chars / len(indices)) < MIN_NATIVE_CHARS_PER_PAGE


@app.get("/")
def read_root():
    return {"Hello": "Testmaker App"}


@app.post("/pdf-previews")
async def get_pdf_previews(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    try:
        suffix = os.path.splitext(file.filename)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name

        doc = fitz.open(temp_path)
        previews = []
        for page_num in range(len(doc)):
            page = doc[page_num]
            pix = page.get_pixmap(dpi=50)
            img_base64 = base64.b64encode(pix.tobytes("png")).decode("utf-8")
            previews.append(
                {
                    "page": page_num + 1,
                    "thumbnail": f"data:image/png;base64,{img_base64}",
                }
            )
        doc.close()
        os.unlink(temp_path)
        return {"numPages": len(previews), "previews": previews}
    except Exception as e:
        if "temp_path" in locals() and os.path.exists(temp_path):
            os.unlink(temp_path)
        raise HTTPException(
            status_code=500, detail=f"Failed to generate previews: {str(e)}"
        )


@app.post("/extract-pdf")
async def extract_pdf(file: UploadFile = File(...), pages: str = Form(None)):
    filename = file.filename
    if not filename or not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    try:
        suffix = os.path.splitext(filename)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name

        page_list = None
        if pages:
            try:
                selected_pages = json.loads(pages)
                page_list = [p - 1 for p in selected_pages]
            except Exception:
                pass

        doc = fitz.open(temp_path)
        num_pages = len(doc)
        use_ocr = pdf_needs_ocr(doc, page_list)
        doc.close()

        if use_ocr:
            md_text = ocr_pdf(temp_path, page_list)
        else:
            md_text = pymupdf4llm.to_markdown(
                temp_path, pages=page_list, ignore_graphics=True
            )
            if not md_text.strip():
                md_text = ocr_pdf(temp_path, page_list)

        os.unlink(temp_path)

        return {"text": md_text, "numPages": num_pages}
    except Exception as e:
        if "temp_path" in locals() and os.path.exists(temp_path):
            os.unlink(temp_path)
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")
