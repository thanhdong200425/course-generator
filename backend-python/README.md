# backend-python

FastAPI service used by the NestJS backend (`FASTAPI_BASE_URL`).

| Endpoint | What it does |
|---|---|
| `GET /` | Health check |
| `POST /pdf-previews` | Returns a small PNG thumbnail for each page |
| `POST /extract-pdf` | Returns the PDF text as Markdown. Scanned pages use PaddleOCR |

## Run

```bash
uv sync
uv run uvicorn main:app --host 127.0.0.1 --port 8000
```

- PaddleOCR downloads its models (about 21 MB) the first time it reads a scanned PDF.
- The local reranker (bge-reranker) and the PhoBERT difficulty classifier were removed on 2026-12-11. Gemini does this work now.
