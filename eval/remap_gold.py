"""Propose new relevantChunkIds after an upload was processed again.

Old chunks come from `git show <rev>:eval/corpus_chunks.json`, new chunks from
eval/corpus_chunks.json. Each old relevant chunk is compared with every new
chunk of the same upload by consonant skeleton (PaddleOCR dropped most vowels
with diacritics but kept consonants). A new chunk is proposed when it holds at
least MIN_SHARE of the old chunk's 6-grams.

This only proposes labels. Read every proposed chunk before you change
gold_queries.json.

Run from the repo root:  python3 -I eval/remap_gold.py [git rev, default HEAD]
"""

import json
import subprocess
import sys
import unicodedata
from pathlib import Path

EVAL_DIR = Path(__file__).resolve().parent
CONSONANTS = set("bcdfghjklmnpqrstvwxzđ")
N = 6
MIN_SHARE = 0.2


def skeleton(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    return "".join(ch for ch in text if ch in CONSONANTS)


def grams(text: str) -> set[str]:
    s = skeleton(text)
    return {s[i : i + N] for i in range(len(s) - N + 1)}


def main() -> None:
    rev = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
    old_raw = subprocess.run(
        ["git", "show", f"{rev}:eval/corpus_chunks.json"],
        cwd=EVAL_DIR.parent, check=True, capture_output=True, text=True,
    ).stdout
    old = {c["chunkId"]: c["content"] for c in json.loads(old_raw) if c["chunkId"]}
    new_chunks = json.loads((EVAL_DIR / "corpus_chunks.json").read_text())
    new = {c["chunkId"]: c["content"] for c in new_chunks if c["chunkId"]}
    new_grams = {cid: grams(text) for cid, text in new.items()}
    gold = json.loads((EVAL_DIR / "gold_queries.json").read_text())

    proposal = {}
    for q in gold:
        print(f"\n=== {q['id']} [{q.get('source')}] {q['query']}")
        picked: list[str] = []
        for old_id in q["relevantChunkIds"]:
            upload = old_id.split("_chunk_")[0]
            g = grams(old[old_id])
            shares = sorted(
                (
                    (len(g & ng) / max(1, len(g)), cid)
                    for cid, ng in new_grams.items()
                    if cid.startswith(upload)
                ),
                reverse=True,
            )
            hits = [(s, cid) for s, cid in shares if s >= MIN_SHARE]
            print(f"  old #{old_id.split('_chunk_')[1]} -> " + ", ".join(
                f"#{cid.split('_chunk_')[1]}({s:.2f})" for s, cid in hits
            ))
            for _, cid in hits:
                if cid not in picked:
                    picked.append(cid)
        picked.sort(key=lambda cid: int(cid.split("_chunk_")[1]))
        proposal[q["id"]] = picked
        print("  proposed:", [cid.split("_chunk_")[1] for cid in picked])

    out = EVAL_DIR / ".cache" / "gold_proposal.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(proposal, indent=2) + "\n")
    print(f"\nWrote {out}")


if __name__ == "__main__":
    main()
