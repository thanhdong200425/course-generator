# Case study: RAG baseline — Dense vs Rerank

## 1. Bối cảnh & mục tiêu

App sinh bài học/câu hỏi từ PDF của giáo viên, hiện dùng RAG để lấy ngữ cảnh đưa vào Gemini. Mục tiêu của baseline này: đo chất lượng retrieval hiện tại (dense) và xem thêm reranker có cải thiện được không, trước khi quyết định hướng cải tiến.

## 2. Kiến trúc pipeline

```mermaid
flowchart LR
  A[PDF] --> B["Extract text (pymupdf4llm)<br/>hoặc OCR (Tesseract vie)<br/>qua Python service /extract-pdf"]
  B --> C["Chunking theo ký tự<br/>1000 ký tự, overlap 200"]
  C --> D["Embedding<br/>gemini-embedding-2"]
  D --> E[(Qdrant)]
  Q[Query] --> F["Dense retrieve<br/>ChapterRetrievalService<br/>lấy 20 chunk"]
  E --> F
  F --> R["Rerank<br/>bge-reranker-v2-m3<br/>giữ top 10"]
  R --> G["Gemini<br/>sinh bài / câu hỏi"]
```

- PDF được gửi sang Python service để lấy text. Service dùng text layer nếu có, nếu không thì OCR bằng Tesseract (model `vie`).
- NestJS cắt text thành chunk cố định 1000 ký tự, overlap 200, rồi embed và lưu vào Qdrant.
- App hiện tại: `retrieveChunksByUploadIds` lấy 10 chunk gần query nhất (dense, cosine) và đưa vào prompt của Gemini.
- Bước rerank (ô "Rerank" trong hình) là đề xuất từ case study này. **App chưa có bước này** (xem mục 6).

## 3. Eval setup

- **Corpus:** 87 chunk, export từ Qdrant bằng `export_corpus.ts`.
  - 73 chunk từ SGK `12e5b1c6-…` (trang PDF 5–54, OCR lại bằng Tesseract ngày 2026-12-15).
  - 14 chunk từ đề cương `6a4877f6-…` (có text layer, không qua OCR).
- **Gold queries:** 15 câu trong `gold_queries.json`, gồm 9 câu `sgk_ocr` và 6 câu `de_cuong`. Mỗi câu có danh sách `relevantChunkIds` làm ground truth.
  - Chunk là "đúng" nếu, ngoài 200 ký tự overlap ở đầu, nó chứa phần lý thuyết trả lời query (định nghĩa, quy tắc, công thức, tóm tắt). Chunk chỉ có bài tập thì không tính.
  - Nhãn của 9 câu SGK được gán lại sau khi OCR lại, vì ranh giới chunk đã đổi. Lý do cho từng chunk nằm trong `recall-summary.md`.
- **Metric:** Recall@k = tỉ lệ chunk đúng của một câu nằm trong top k. Báo cáo trung bình trên 15 câu với k = 3, 5, 10.
- **Rerank:** dense lấy 20 chunk (fetchK = 20), reranker xếp lại đúng 20 chunk đó. Hai model: `Qwen3-Reranker-0.6B` và `bge-reranker-v2-m3`, chạy local.

## 4. Dense vs Rerank

Kết quả trên text đã sửa OCR (run `2026-12-15T02-30-13-374Z`):

| Retriever | Recall@3 | Recall@5 | Recall@10 |
| --- | ---: | ---: | ---: |
| dense | 78,3% | 91,1% | 96,1% |
| dense + Qwen3-Reranker-0.6B | 71,7% | **95,0%** | **100%** |
| dense + bge-reranker-v2-m3 | **82,2%** | 94,4% | **100%** |

Kết quả cũ trên text mất dấu (PaddleOCR, run `2026-12-14T02-52-45-344Z`), để so sánh:

| Retriever | Recall@3 | Recall@5 | Recall@10 |
| --- | ---: | ---: | ---: |
| dense | 74,4% | 86,7% | 98,3% |
| dense + Qwen3-Reranker-0.6B | 86,1% | 93,3% | 95,0% |
| dense + bge-reranker-v2-m3 | 69,4% | 87,2% | 96,1% |

Nguồn: `eval/recall-summary.md`.

**Kết luận: dùng dense + bge.** Dense lấy 20 chunk, bge xếp lại, giữ top 10 đưa vào Gemini.

- Ở top 10 (số chunk app đang dùng), bge đạt 100%, dense đạt 96,1%.
- bge tốt nhất ở @3 (82,2%), và gần bằng Qwen ở @5 (94,4% so với 95,0%).
- Qwen giảm ở @3 (71,7%). Nó hay đưa chunk bài tập nằm ngay cạnh phần lý thuyết lên top 3. Ví dụ q2: chunk "tính nhanh 97 + 19" ở hạng 1.
- bge giúp nhiều nhất ở những câu dense xếp sai. Ví dụ:
  - q12: `chunk_4` ở hạng 13 với dense, lên hạng 2 với bge.
  - q6: `chunk_44` ở hạng 13 với dense, lên hạng 2 với bge.
- **Kết luận cũ bị đảo ngược.** Bản trước chọn "giữ dense, loại bge". Kết luận đó dựa trên text mất dấu: bge là model đa ngôn ngữ, và có lẽ nó không hiểu được text kiểu "Phép cng và phép nhn".
- **Lưu ý:**
  - Chỉ có 15 câu. Mỗi câu đổi kết quả là trung bình dịch vài điểm phần trăm, nên các chênh lệch nhỏ chưa chắc có ý nghĩa.
  - Quy tắc "bài tập không tính" ảnh hưởng nhiều đến số @3 của Qwen.

## 5. Ba điểm yếu

1. **Extraction làm mất chữ có dấu ở file SGK — đã sửa (2026-12-15).**
   - File SGK là bản scan, không có text layer, nên luôn đi qua OCR.
   - Model OCR cũ (PaddleOCR `latin_PP-OCRv5_mobile_rec`) không có 45/67 chữ thường có dấu (ộ, ố, ự, ủ…). Ví dụ: *"Các bn đó mun chia đu 36 ngưi"*.
   - Đã đổi sang Tesseract `vie`. Trên 2 trang mẫu, tỉ lệ từ đúng tăng từ 35% lên 96%. Số ký tự trong dải U+1EA0–U+1EF9 của file SGK tăng từ 0 lên 6302.
   - Lỗi còn lại của Tesseract: tiêu đề in đậm, chữ nghiêng, số mũ (a⁵ thành "a5"), bảng.
2. **Chunking cắt theo số ký tự nên cắt ngang ý (vẫn còn).**
   - q6 (tính chất chia hết của một tổng): 311 ký tự đầu của `sgk chunk_44` là hướng dẫn máy tính bỏ túi và câu đố. §10 chỉ bắt đầu sau đó. Dense xếp chunk này ở hạng 13, nên Recall@10 của dense giảm.
   - q8 (số nguyên tố và hợp số): `sgk chunk_61` có bài tập ước/bội và trò chơi "Đưa ngựa về đích" ở nửa đầu. Heading §14 bắt đầu ở ký tự 502/1000. Định nghĩa *"Số nguyên tố là…"* bắt đầu ở ký tự 905, và bị cắt sang `chunk_62`.
   - q12 (trung điểm): `de_cuong chunk_10` kết thúc giữa từ: *"Gọi A và B lần lượt là trung điểm của cá"*. Phần còn lại *"c các đoạn thẳng EF và EA…"* nằm ở `chunk_11`.
   - Trang PDF 16 và 17 của SGK là cùng một trang, bị scan 2 lần. Bảng tính chất phép cộng và phép nhân xuất hiện 2 lần trong các chunk 16–18.
   - Overlap 200 giúp chunk sau giữ lại phần bị cắt. Nhưng overlap không gom được cả một mục vào một chunk, và chunk vẫn có thể bắt đầu hoặc kết thúc giữa câu.
3. **Similarity score của dense sát nhau nên thứ hạng dễ đảo.**
   - q12 dense: top 5 có score 0,6040 / 0,6006 / 0,5981 / 0,5931 / 0,5901, chênh nhau khoảng 0,01. `chunk_4` của q12 ở hạng 13.
   - bge tách các chunk này rõ hơn: 0,9312 / 0,7306 / 0,6465 / 0,3568. Nhờ vậy `chunk_4` lên hạng 2.
   - Đây là lý do chính để thêm reranker.

## 6. Hướng cải tiến

1. ~~**Sửa extraction (điểm yếu 1)**~~ — **xong.** OCR đổi sang Tesseract, SGK được xử lý lại (`reingest_upload.ts`), corpus được export lại, nhãn được gán lại, baseline được đo lại (mục 4).
2. **Thêm bge rerank vào app (điểm yếu 3):** trong luồng sinh câu hỏi, lấy 20 chunk dense, rerank bằng `bge-reranker-v2-m3`, giữ 10.
   - Cần đo trước khi làm:
     - **Latency** (độ trễ) của 20 cặp (query, chunk) trên CPU. Eval hiện chạy trên MPS (GPU của Mac).
     - **RAM.** Model có khoảng 568M tham số (dựa trên XLM-RoBERTa-large), tức khoảng 2,2 GB ở fp32. VPS dưới 4 GB sẽ rất chật. Có thể thử fp16, bản ONNX hoặc bản quantized (lượng tử hoá), hoặc dịch vụ rerank bên ngoài.
   - Chạy lại `yarn eval` sau khi tích hợp, để chắc số trong app khớp với số trong eval.
3. **Chunk theo cấu trúc (điểm yếu 2):** cắt theo heading, đoạn văn, câu hỏi thay vì theo số ký tự. Giữ một mục, hoặc một bài cùng lời giải, trong một chunk.
   - Có thể thử parent-child retrieval: tìm bằng chunk nhỏ cho chính xác, trả về đoạn cha lớn hơn để đủ ngữ cảnh.
   - Sau khi đổi chunk thì phải gán nhãn gold lại.
4. **So sánh long-context với RAG (điểm yếu 2 và 3, và để đơn giản hoá pipeline):** gửi thẳng cả PDF cho Gemini và so với RAG về chất lượng, latency và chi phí. Chọn cách theo ngưỡng số token của tài liệu (bắt đầu quanh 200k, chốt bằng kết quả eval).
   - Kết quả `longcontext-summary.md` hiện có được đo trên text SGK mất dấu. Cần chạy lại trên corpus mới, và sửa câu "reference chunks … may contain broken Vietnamese diacritics" trong prompt của `compare_longcontext.ts`.

---

*Ghi chú: các số trong mục 4 được đo trên dữ liệu sau khi sửa OCR (2026-12-15). Bảng cũ (PaddleOCR) chỉ để so sánh.*
