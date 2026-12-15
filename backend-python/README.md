# backend-python

FastAPI service used by the NestJS backend (`FASTAPI_BASE_URL`).

| Endpoint | What it does |
|---|---|
| `GET /` | Health check |
| `POST /pdf-previews` | Returns a small PNG thumbnail for each page |
| `POST /extract-pdf` | Returns the PDF text as Markdown. Scanned pages use Tesseract OCR |

## Run

Needs the `tesseract` program (OCR for scanned PDFs):

```bash
brew install tesseract          # macOS
sudo apt install tesseract-ocr  # Ubuntu/Debian VPS
```

```bash
uv sync
uv run uvicorn main:app --host 127.0.0.1 --port 8000
```

- The Vietnamese model `tessdata/vie.traineddata` (tessdata_fast, 531 KB) is in the repo. No language pack is needed.
- OCR takes about 0.5 s and about 70 MB of RAM per page (300 dpi).
- PaddleOCR was removed on 2026-12-15. Its Latin model has no ộ, ố, ự, ủ, ... so it dropped most Vietnamese diacritics.

## Test

```bash
uv run pytest
```

- `tests/test_ocr.py` runs OCR on page 16 of `backend/chunks/sach-giao-khoa-toan-6-tap-1.pdf` and checks Vietnamese words. It is skipped when `tesseract` is not installed.
- The local reranker (bge-reranker) and the PhoBERT difficulty classifier were removed on 2026-12-11. Gemini does this work now.
