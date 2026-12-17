"""Find which PDF pages an old upload was built from.

The DB does not store the pages the user picked. The old chunks were OCR-ed by
PaddleOCR, which dropped most Vietnamese vowels with diacritics but kept the
consonants ("cộng" -> "cng"). So we compare consonant skeletons: each old chunk
against each page OCR-ed again with Tesseract.

Run from backend-python/ (it imports main.ocr_pdf):
  cd backend-python && uv run python ../eval/find_selected_pages.py <pdf> <pdfUploadId>

Writes the Tesseract text of every page to eval/.cache/pages_<pdf name>.json
(reused by remap_gold.py) and prints the matched pages as a JSON list (1-based).
"""

import json
import subprocess
import sys
import unicodedata
from pathlib import Path

import main  # backend-python/main.py

EVAL_DIR = Path(__file__).resolve().parent
CONSONANTS = set("bcdfghjklmnpqrstvwxzđ")
N = 6


def skeleton(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower()).replace("d̵", "đ")
    return "".join(ch for ch in text if ch in CONSONANTS)


def grams(s: str) -> set[str]:
    return {s[i : i + N] for i in range(len(s) - N + 1)}


def old_chunks(upload_id: str) -> list[dict]:
    raw = subprocess.run(
        ["git", "show", "HEAD:eval/corpus_chunks.json"],
        cwd=EVAL_DIR.parent, check=True, capture_output=True, text=True,
    ).stdout
    chunks = [c for c in json.loads(raw) if c["pdfUploadId"] == upload_id]
    return sorted(chunks, key=lambda c: int(c["chunkId"].split("_chunk_")[1]))


def page_texts(pdf: Path) -> list[str]:
    cache = EVAL_DIR / ".cache" / f"pages_{pdf.stem}.json"
    if cache.exists():
        return json.loads(cache.read_text())
    import fitz

    with fitz.open(pdf) as doc:
        count = len(doc)
    texts = [
        "\n\n".join(page["text"] for page in main.ocr_pdf(str(pdf), [i]))
        for i in range(count)
    ]
    cache.parent.mkdir(parents=True, exist_ok=True)
    cache.write_text(json.dumps(texts, ensure_ascii=False))
    return texts


def main_() -> None:
    pdf, upload_id = Path(sys.argv[1]), sys.argv[2]
    pages = [grams(skeleton(t)) for t in page_texts(pdf)]
    picked: set[int] = set()
    for chunk in old_chunks(upload_id):
        g = grams(skeleton(chunk["content"]))
        scores = sorted(
            ((len(g & p) / max(1, len(g)), i + 1) for i, p in enumerate(pages)), reverse=True
        )
        hits = [(page, s) for s, page in scores if s >= 0.25]
        picked.update(page for page, _ in hits)
        top = ", ".join(f"p{page}={s:.2f}" for s, page in scores[:3])
        flag = "" if hits else "   <-- NO PAGE >= 0.25"
        print(f"{chunk['chunkId'].split('_chunk_')[1]:>3}: {top}{flag}")
    result = sorted(picked)
    print("pages:", json.dumps(result))
    gaps = [p for p in range(result[0], result[-1] + 1) if p not in picked] if result else []
    print("gaps inside the range:", gaps)


if __name__ == "__main__":
    main_()
