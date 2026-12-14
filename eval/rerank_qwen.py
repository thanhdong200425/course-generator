"""Rerank dense candidates with one CrossEncoder, named on the command line.

Stdin/stdout is one JSON object per line so the model loads once per eval run.

Request:  {"id": 0, "query": "...", "documents": ["...", "..."]}
Response: {"id": 0, "scores": [0.1, -2.3]}
Ready:    {"ready": true}

    uv run --no-project --with sentence-transformers python eval/rerank_qwen.py <model>
"""

import json
import sys

from sentence_transformers import CrossEncoder

# English instruction, as Qwen recommends. The queries themselves stay Vietnamese.
INSTRUCTION = (
    "Given a Vietnamese grade-6 math query, retrieve the textbook passage "
    "that explains the concept needed to answer it"
)
# Chunks in this corpus are at most 1000 characters, plus the chat template.
MAX_LENGTH = 2048


def device() -> str:
    import torch

    if torch.backends.mps.is_available():
        return "mps"
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"


def load_model(model_name: str) -> CrossEncoder:
    chosen = device()
    print(f"loading {model_name} on {chosen}", file=sys.stderr, flush=True)
    # Qwen is instruction-tuned. bge-reranker scores the raw query-passage pair.
    if model_name.startswith("Qwen/Qwen3-Reranker"):
        return CrossEncoder(
            model_name,
            device=chosen,
            max_length=MAX_LENGTH,
            prompts={"math": INSTRUCTION},
            default_prompt_name="math",
        )
    return CrossEncoder(model_name, device=chosen, max_length=MAX_LENGTH)


def main() -> None:
    if len(sys.argv) != 2:
        print("usage: rerank_qwen.py <huggingface-model>", file=sys.stderr)
        sys.exit(2)
    model = load_model(sys.argv[1])
    print(json.dumps({"ready": True}), flush=True)
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        request = json.loads(line)
        request_id = request.get("id")
        documents = request.get("documents") or []
        try:
            if not documents:
                scores: list[float] = []
            else:
                pairs = [(request["query"], document) for document in documents]
                predicted = model.predict(pairs, show_progress_bar=False, batch_size=4)
                scores = [float(score) for score in predicted]
            print(json.dumps({"id": request_id, "scores": scores}), flush=True)
        except Exception as error:  # report one query and keep the process up
            print(
                json.dumps({"id": request_id, "error": str(error)}),
                flush=True,
            )


if __name__ == "__main__":
    main()
