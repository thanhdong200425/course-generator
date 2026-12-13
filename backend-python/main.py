import base64
import json
import os
import tempfile
import time

import fitz
import numpy as np
import pymupdf4llm
from fastapi import FastAPI, File, Form, HTTPException, UploadFile

app = FastAPI()

# Scanned/image pages rarely have selectable text; below this avg → Paddle OCR.
MIN_NATIVE_CHARS_PER_PAGE = 10

_paddle_ocr = None


def _get_paddle_ocr():
    global _paddle_ocr
    if _paddle_ocr is None:
        from paddleocr import PaddleOCR

        # PP-OCRv5 mobile (~21 MB) — much lighter than PaddleOCR-VL (~1.9 GB).
        # latin rec model covers Vietnamese (vi is a Latin-script language).
        _paddle_ocr = PaddleOCR(
            device="cpu",
            text_detection_model_name="PP-OCRv5_mobile_det",
            text_recognition_model_name="latin_PP-OCRv5_mobile_rec",
            use_doc_orientation_classify=False,
            use_doc_unwarping=False,
            use_textline_orientation=False,
        )
    return _paddle_ocr


def _ocr_result_page_text(res) -> str:
    texts = res.get("rec_texts") or []
    return "\n".join(t.strip() for t in texts if t and str(t).strip())


# Same scale PaddleX uses when it reads a PDF itself (zoom=2.0, about 144 dpi).
OCR_RENDER_ZOOM = 2.0


def _render_page_bgr(page: fitz.Page) -> np.ndarray:
    pix = page.get_pixmap(matrix=fitz.Matrix(OCR_RENDER_ZOOM, OCR_RENDER_ZOOM), alpha=False)
    rgb = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
    # PaddleOCR expects BGR arrays (OpenCV order), like its own PDF reader gives.
    return np.ascontiguousarray(rgb[:, :, ::-1])


def ocr_pdf_with_paddle(pdf_path: str, page_list: list[int] | None) -> str:
    """OCR only the selected pages (0-based), one page at a time.

    Before, `ocr.predict(pdf_path)` ran OCR on every page of the file and then
    dropped the pages that were not selected.
    """
    ocr = _get_paddle_ocr()
    doc = fitz.open(pdf_path)
    try:
        indices = _page_indices(doc, page_list)
        parts: list[str] = []
        for done, index in enumerate(indices, start=1):
            started = time.monotonic()
            image = _render_page_bgr(doc[index])
            for res in ocr.predict(image):
                text = _ocr_result_page_text(res)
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
            md_text = ocr_pdf_with_paddle(temp_path, page_list)
        else:
            md_text = pymupdf4llm.to_markdown(
                temp_path, pages=page_list, ignore_graphics=True
            )
            if not md_text.strip():
                md_text = ocr_pdf_with_paddle(temp_path, page_list)

        os.unlink(temp_path)

        return {"text": md_text, "numPages": num_pages}
    except Exception as e:
        if "temp_path" in locals() and os.path.exists(temp_path):
            os.unlink(temp_path)
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")
