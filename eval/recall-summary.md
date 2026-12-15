# Kết quả Recall@3, @5, @10

Nguồn số liệu: `eval/results/2026-12-15T02-30-13-374Z.json` (OCR bằng Tesseract).
Baseline để so sánh: `eval/results/2026-12-14T02-52-45-344Z.json` (OCR bằng PaddleOCR, mất dấu).

- Retriever dense: `ChapterRetrievalService.retrieveChunksByUploadIds`, mỗi câu lấy 20 chunk.
- Reranker: `Qwen/Qwen3-Reranker-0.6B` và `BAAI/bge-reranker-v2-m3`. Mỗi model xếp lại đúng 20 chunk đó.
- Embedding: `gemini-embedding-2`. Embedding của query lấy từ cache: lần chạy này có 0 lần gọi Gemini.
- Số câu: 15 (9 `sgk_ocr`, 6 `de_cuong`).

Recall@k của một câu là tỉ lệ chunk đúng của câu đó nằm trong top k. Số bên dưới là trung bình cộng của các câu, mỗi câu một phiếu.

## Đã thay đổi gì (2026-12-15)

- OCR của `backend-python` đổi từ PaddleOCR (`latin_PP-OCRv5_mobile_rec`) sang Tesseract `vie`.
  - Model Paddle không có 45/67 chữ thường có dấu (ộ, ố, ự, ủ…), nên "phép cộng" thành "phép cng".
- Upload SGK `12e5b1c6-…` được xử lý lại bằng `eval/reingest_upload.ts`:
  - Cùng upload ID, cùng trang PDF 5–54. Các trang được tìm lại bằng `eval/find_selected_pages.py`.
  - Kết quả: 66 chunk cũ → 73 chunk mới.
  - Số ký tự trong dải U+1EA0–U+1EF9 (ạ, ố, ề…): 0 → 6302.
- Upload đề cương `6a4877f6-…` không đổi. 14 chunk giống hệt bản cũ.
- Nhãn của 9 câu `sgk_ocr` được gán lại (xem phần cuối). Nhãn của 6 câu `de_cuong` giữ nguyên.

## Trung bình toàn bộ (trước → sau)

| Retriever | Recall@3 | Recall@5 | Recall@10 |
| --- | ---: | ---: | ---: |
| dense | 74,4% → **78,3%** | 86,7% → **91,1%** | 98,3% → 96,1% |
| dense + Qwen | 86,1% → 71,7% | 93,3% → **95,0%** | 95,0% → **100%** |
| dense + bge | 69,4% → **82,2%** | 87,2% → **94,4%** | 96,1% → **100%** |

## Theo nguồn (trước → sau)

| Retriever | Nguồn | Recall@3 | Recall@5 | Recall@10 |
| --- | --- | ---: | ---: | ---: |
| dense | `sgk_ocr` | 68,5% → 72,2% | 83,3% → 88,0% | 100% → 96,3% |
| dense | `de_cuong` | 83,3% → 87,5% | 91,7% → 95,8% | 95,8% → 95,8% |
| dense + Qwen | `sgk_ocr` | 90,7% → 66,7% | 94,4% → 94,4% | 94,4% → 100% |
| dense + Qwen | `de_cuong` | 79,2% → 79,2% | 91,7% → 95,8% | 95,8% → 100% |
| dense + bge | `sgk_ocr` | 63,0% → 81,5% | 81,5% → 90,7% | 96,3% → 100% |
| dense + bge | `de_cuong` | 79,2% → 83,3% | 95,8% → 100% | 95,8% → 100% |

- Số của `de_cuong` cũng đổi, dù chunk đề cương không đổi.
  - Lý do: mỗi câu tìm trong cả 2 upload. Chunk SGK mới cạnh tranh khác với chunk SGK cũ.

## Đọc kết quả

- **dense tốt hơn ở @3 và @5.** Recall@5: 86,7% → 91,1%.
  - q3 (chia có dư) và q7 (chia hết cho 3, 9) lên hạng cao hơn khi text có đủ dấu.
- **dense giảm nhẹ ở @10** (98,3% → 96,1%). Nguyên nhân là một chunk của q6:
  - `sgk #44` ở hạng 13. 311 ký tự đầu của chunk này là hướng dẫn dùng máy tính bỏ túi và một câu đố. §10 "Tính chất chia hết của một tổng" bắt đầu sau đó.
  - Đây là điểm yếu 2 (chunk cắt theo số ký tự), không phải lỗi OCR.
- **bge tăng mạnh nhất.** Recall@3: 69,4% → 82,2%. Recall@5: 87,2% → 94,4%. Recall@10: 100%.
  - Ở `sgk_ocr`, bge tăng từ 63,0% lên 81,5% ở @3. Có lẽ text có đủ dấu giúp model đa ngôn ngữ này hiểu đúng nội dung.
- **Qwen tăng ở @5 và @10, nhưng giảm ở @3** (86,1% → 71,7%).
  - Top 3 của Qwen giờ có các chunk bài tập nằm ngay sau phần lý thuyết. Theo quy tắc gán nhãn, các chunk này không được tính là đúng. Ví dụ:
    - q2: `#20` (bài "tính nhanh" và ví dụ 97 + 19) ở hạng 1.
    - q4: `#39` (bài "chia hai luỹ thừa cùng cơ số") ở hạng 2.
    - q7: `#57`, `#56` (bài tập chia hết cho 3, 9) ở hạng 2 và 3.
    - q9: `#59` (§13 "Ước và bội") ở hạng 1.
  - Lúc text còn lỗi, Qwen có lẽ không nhận ra các bài tập này liên quan.
  - Vì vậy, số @3 của Qwen phụ thuộc nhiều vào quy tắc "bài tập không tính". Nếu tính cả bài tập là đúng, Qwen sẽ cao hơn.
- **Ở top 10 (app đang dùng):** cả hai reranker đạt 100%, còn dense đạt 96,1%.
  - Trước khi sửa OCR thì ngược lại: dense đạt 98,3%, cao hơn cả hai reranker.
- **Kết luận cho baseline cũ cần xem lại.** Case study cũ chọn "giữ dense, bỏ bge" dựa trên text lỗi. Trên text sạch:
  - bge tốt nhất ở @3 (82,2%) và tốt ngang Qwen ở @10.
  - Qwen tốt nhất ở @5 (95,0%).
- **Lưu ý:** chỉ có 15 câu, và 4 câu đổi số chunk đúng (q2, q3, q4, q9). Một câu đổi kết quả là trung bình dịch vài điểm %. So sánh từng câu chỉ để tham khảo.

## Từng câu, Recall@5 (trước → sau)

| Câu | Nguồn | Số chunk đúng | Dense | Qwen | bge | Query |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| q1 | sgk_ocr | 2 → 2 | 100% → 100% | 100% → 50% | 50% → 50% | các cách viết một tập hợp và kí hiệu thuộc, không thuộc |
| q2 | sgk_ocr | 3 → 4 | 33,3% → 75% | 100% → 100% | 100% → 100% | các tính chất của phép cộng và phép nhân số tự nhiên để tính nhanh |
| q3 | sgk_ocr | 3 → 2 | 66,7% → 100% | 100% → 100% | 100% → 100% | phép chia hết và chia có dư, số dư phải nhỏ hơn số chia |
| q4 | sgk_ocr | 2 → 3 | 100% → 100% | 100% → 100% | 100% → 66,7% | quy tắc nhân và chia hai lũy thừa có cùng cơ số |
| q5 | sgk_ocr | 2 → 2 | 100% → 100% | 100% → 100% | 100% → 100% | thứ tự làm phép tính khi biểu thức có ngoặc tròn, ngoặc vuông, ngoặc nhọn |
| q6 | sgk_ocr | 3 → 3 | 100% → 66,7% | 100% → 100% | 33,3% → 100% | xét một tổng có chia hết cho một số không mà không cần tính tổng |
| q7 | sgk_ocr | 3 → 3 | 100% → 100% | 100% → 100% | 100% → 100% | nhận biết số chia hết cho 3, cho 9 qua tổng các chữ số |
| q8 | sgk_ocr | 2 → 2 | 50% → 50% | 50% → 100% | 50% → 100% | phân biệt số nguyên tố và hợp số |
| q9 | sgk_ocr | 3 → 2 | 100% → 100% | 100% → 100% | 100% → 100% | tìm ước chung và bội chung của hai số |
| q10 | de_cuong | 2 | 100% → 100% | 100% → 100% | 100% → 100% | bài toán mua bán có lãi lỗ tính theo phần trăm giá vốn |
| q11 | de_cuong | 2 | 100% → 100% | 100% → 100% | 100% → 100% | làm tròn số thập phân đến hàng phần mười, phần trăm |
| q12 | de_cuong | 4 | 75% → 75% | 50% → 75% | 75% → 100% | trung điểm của đoạn thẳng và cách tính độ dài đoạn thẳng |
| q13 | de_cuong | 4 | 75% → 100% | 100% → 100% | 100% → 100% | nhận dạng góc nhọn, góc vuông, góc tù, góc bẹt dựa vào số đo |
| q14 | de_cuong | 2 | 100% → 100% | 100% → 100% | 100% → 100% | câu trắc nghiệm về các kết quả có thể xảy ra khi tung đồng xu hoặc gieo xúc xắc |
| q15 | de_cuong | 1 | 100% → 100% | 100% → 100% | 100% → 100% | những kiến thức trọng tâm cần ôn thi cuối học kì 2 môn toán lớp 6 |

## Nhãn mới cho `sgk_ocr`

Quy tắc gán nhãn:
- Một chunk là "đúng" nếu, ngoài 200 ký tự overlap ở đầu chunk, nó còn chứa phần lý thuyết trả lời query. Lý thuyết gồm: định nghĩa, quy tắc, công thức tổng quát, tóm tắt.
- Chunk chỉ có bài tập, "Luyện tập" hoặc "Có thể em chưa biết" thì không tính.

Cách làm:
1. `eval/remap_gold.py` đề xuất chunk mới cho mỗi chunk đúng cũ (so khung phụ âm, ngưỡng 0,2).
2. Tôi đọc từng chunk ứng viên và áp dụng quy tắc trên.
3. Tôi tìm từ khoá trong cả 73 chunk để chắc không bỏ sót chunk nào.

| Câu | Chunk cũ | Chunk mới | Lý do |
| --- | --- | --- | --- |
| q1 | 0, 1 | 0, 1 | #0: "Cách viết. Các kí hiệu", A = {0; 1; 2; 3}. #1: kí hiệu ∈ / ∉ và hai cách viết tập hợp. #2 không tính: lý thuyết chỉ nằm trong phần overlap |
| q2 | 15, 16, 17 | 16, 17, 18, 19 | Trang PDF 16 và 17 bị scan 2 lần, nên bảng tính chất xuất hiện 2 lần: #16 (đầu bảng), #17 (đủ bảng), #18 (bảng lần 2 và phát biểu bằng lời), #19 (phát biểu bằng lời, "tính nhanh"). #20, #24, #25 là bài tập |
| q3 | 24, 25, 26 | 27, 28 | #27: mục "Phép chia hết và phép chia có dư". #28: a = b.q + r (0 ≤ r < b) và tóm tắt "số dư bao giờ cũng nhỏ hơn số chia". #29 chỉ có 3 dòng overlap, còn lại là bài tập |
| q4 | 32, 34 | 35, 37, 38 | #35: quy tắc nhân. #37: §8 và công thức chia tổng quát. #38: quy ước a⁰ = 1 và quy tắc chia. #36, #39 là bài tập |
| q5 | 36, 37 | 40, 41 | #40: thứ tự thực hiện phép tính, đầu mục có dấu ngoặc. #41: quy tắc ngoặc tròn → vuông → nhọn và tóm tắt. #39 chỉ có tiêu đề §9 |
| q6 | 40, 41, 42 | 44, 45, 46 | §10: tính chất 1 (#44, #45) và tính chất 2 (#45, #46). #47 là bài tập |
| q7 | 48, 49, 50 | 53, 54, 55 | #53: nhận xét mở đầu. #54: dấu hiệu chia hết cho 9. #55: dấu hiệu chia hết cho 3. #52 chỉ có tiêu đề §12. #56 là bài tập. #57 không tính: nằm trong "Luyện tập", dù có một câu mở rộng ("tổng các chữ số chia cho 9 dư m thì số đó chia cho 9 dư m"). Đây là trường hợp ranh giới |
| q8 | 55, 56 | 61, 62 | #61: §14 và định nghĩa số nguyên tố. #62: định nghĩa hợp số và chú ý. #63 là bảng số nguyên tố |
| q9 | 63, 64, 65 | 70, 71 | #70: ước chung. #71: bội chung. #72 chỉ có overlap và "giao của hai tập hợp" |

## Giới hạn

- Tesseract vẫn đọc sai một số chỗ:
  - tiêu đề in đậm ("Phép cộng vỏ phép nhân");
  - chữ nghiêng ("zổng" thay cho "tổng");
  - số mũ (a⁵ thành "a5" hoặc "aŠ");
  - bảng.
- Chunk vẫn cắt theo 1000 ký tự (điểm yếu 2 chưa sửa).
- Dữ liệu cũ (Qdrant point kèm vector và doc Mongo) được backup ở `eval/.cache/backup/` (không commit).
