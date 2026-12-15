# RAG (A) vs long-context (B)

Run 2026-12-14T03:29:11.887Z, model `gemini-3.5-flash-lite` for generation and judge, seed 20261214.
Raw results: `eval/results/longcontext-2026-12-14T03-29-11-887Z.json`.

Both methods use the production question prompt (`QuestionPromptService.buildPrompt`) with 5 questions (2 easy, 2 medium, 1 hard) and the gold query as focus. A puts the top 10 retrieved chunks after "Context:"; B puts the original PDFs there instead.

Notes:
- A latency covers query embedding, Qdrant search and generation. B latency covers generation only; the PDFs are read from local disk once before the run.
- Output tokens below include thinking tokens (derived as total − input − output), since Gemini bills them as output.
- Only the pages picked at upload time were OCR-ed and indexed, so A can only see those pages while B sees every page of each PDF.
- Scores are from a same-model LLM judge (1–5) with A/B shuffled into "Output 1" / "Output 2".

## Documents sent to B

| pdfUploadId | File | Size (KB) | Tokens (countTokens) |
|---|---|---:|---:|
| `12e5b1c6-768a-4840-b478-abd0ca1fe2b1` | sach-giao-khoa-toan-6-tap-1.pdf | 3974 | 73921 |
| `6a4877f6-d076-4ff1-9edf-58c6f43a3840` | de-cuong-cuoi-ky-2-toan-6-nam-2025-2026-truong-thcs-duong-van-manh-tp-hcm.pdf | 388 | 3361 |

## Per query

| Query | Source | Method | Coverage | Accuracy | Groundedness | Latency (ms) | Input tok | Output tok | Cost | Passes production validation |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| q1 | sgk_ocr | A | 4 | 5 | 5 | 2906 | 4814 | 780 | chưa có giá | yes |
| q1 | sgk_ocr | B | 5 | 5 | 5 | 9889 | 74704 | 960 | chưa có giá | yes |
| q8 | sgk_ocr | A | 5 | 5 | 5 | 2824 | 5633 | 882 | chưa có giá | yes |
| q8 | sgk_ocr | B | 5 | 5 | 5 | 6420 | 74700 | 776 | chưa có giá | yes |
| q4 | sgk_ocr | A | 5 | 5 | 5 | 52751 | 5731 | 632 | chưa có giá | yes |
| q4 | sgk_ocr | B | 5 | 5 | 5 | 4519 | 74704 | 575 | chưa có giá | yes |
| q12 | de_cuong | A | 5 | 5 | 5 | 2672 | 4765 | 687 | chưa có giá | yes |
| q12 | de_cuong | B | 5 | 5 | 5 | 4845 | 74704 | 969 | chưa có giá | yes |
| q14 | de_cuong | A | 5 | 5 | 5 | 13121 | 4611 | 765 | chưa có giá | yes |
| q14 | de_cuong | B | 4 | 5 | 5 | 6460 | 74715 | 698 | chưa có giá | yes |

## Mean

| Method | Runs ok | Judged | Coverage | Accuracy | Groundedness | Latency (ms) | Latency median (ms) | Input tok | Output tok | Cost |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 5/5 | 5 | 4.80 | 5.00 | 5.00 | 14855 | 2906 | 5111 | 749 | chưa có giá |
| B | 5/5 | 5 | 4.80 | 5.00 | 5.00 | 6427 | 6420 | 74705 | 796 | chưa có giá |
