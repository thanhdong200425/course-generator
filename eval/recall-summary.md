# Kết quả Recall@3, @5, @10

Nguồn số liệu: `eval/results/2026-12-14T02-52-45-344Z.json`. Dense khớp lần chạy `2026-12-11T09-03-04-621Z` và `2026-12-14T02-28-26-891Z`.

- Retriever dense: `ChapterRetrievalService.retrieveChunksByUploadIds`, mỗi câu lấy 20 chunk
- Reranker: `Qwen/Qwen3-Reranker-0.6B` và `BAAI/bge-reranker-v2-m3`, mỗi model xếp lại đúng 20 chunk đó
- Embedding: `gemini-embedding-2`
- Số câu: 15 (9 `sgk_ocr`, 6 `de_cuong`)

Recall@k của một câu là tỉ lệ chunk đúng của câu đó nằm trong top k. Số bên dưới là trung bình cộng các câu, mỗi câu một phiếu, làm tròn 1 chữ số thập phân.

## Trung bình toàn bộ

| Retriever | Số câu | Recall@3 | Recall@5 | Recall@10 |
| --- | ---: | ---: | ---: | ---: |
| dense | 15 | 74,4% | 86,7% | 98,3% |
| dense + Qwen | 15 | 86,1% | 93,3% | 95,0% |
| dense + bge | 15 | 69,4% | 87,2% | 96,1% |

## Theo nguồn

| Retriever | Nguồn | Số câu | Recall@3 | Recall@5 | Recall@10 |
| --- | --- | ---: | ---: | ---: | ---: |
| dense | `sgk_ocr` | 9 | 68,5% | 83,3% | 100% |
| dense | `de_cuong` | 6 | 83,3% | 91,7% | 95,8% |
| dense + Qwen | `sgk_ocr` | 9 | 90,7% | 94,4% | 94,4% |
| dense + Qwen | `de_cuong` | 6 | 79,2% | 91,7% | 95,8% |
| dense + bge | `sgk_ocr` | 9 | 63,0% | 81,5% | 96,3% |
| dense + bge | `de_cuong` | 6 | 79,2% | 95,8% | 95,8% |

## Đọc kết quả

Qwen xếp lại tốt hơn bge trên bộ này. Recall@5 là 93,3% với Qwen và 87,2% với bge. Recall@3 cũng vậy: Qwen 86,1%, bge 69,4%, thấp hơn cả dense (74,4%).

Qwen kéo chunk đúng lên danh sách ngắn, chủ yếu ở `sgk_ocr`. q2 là ví dụ rõ: 3 chunk đúng ở hạng 1, 6 và 10 được kéo lên hạng 2, 3 và 1, nên Recall@5 từ 33,3% lên 100%. bge cũng đưa q2 lên 100% ở @5, nhưng làm hai câu dense đã đúng bị tụt: q1 từ 100% xuống 50%, q6 từ 100% xuống 33,3%. Ở `sgk_ocr`, Recall@5 của bge là 81,5%, thấp hơn dense (83,3%). bge chỉ nhỉnh hơn Qwen ở đề cương: Recall@5 là 95,8% so với 91,7%.

App đang đưa 10 chunk vào bước sinh câu. Ở ngưỡng đó cả hai reranker đều thấp hơn dense (98,3%). Qwen còn 95,0% vì q8 đẩy một chunk đúng từ hạng 7 xuống hạng 14. bge còn 96,1% vì q6 đẩy một chunk đúng ra ngoài top 10. q12 vẫn thiếu một chunk đúng nằm ngoài top 20, nên xếp lại 20 chunk này không kéo được nó vào.

Với top 3 đến top 5, Qwen đáng dùng hơn bge. Với top 10 như hiện tại, dense vẫn đủ hơn cả hai.

## Từng câu, Recall@5

| Câu | Nguồn | Chunk đúng | Dense | Qwen | bge | Query |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| q1 | sgk_ocr | 2 | 100% | 100% | 50% | các cách viết một tập hợp và kí hiệu thuộc, không thuộc |
| q2 | sgk_ocr | 3 | 33,3% | 100% | 100% | các tính chất của phép cộng và phép nhân số tự nhiên để tính nhanh |
| q3 | sgk_ocr | 3 | 66,7% | 100% | 100% | phép chia hết và chia có dư, số dư phải nhỏ hơn số chia |
| q4 | sgk_ocr | 2 | 100% | 100% | 100% | quy tắc nhân và chia hai lũy thừa có cùng cơ số |
| q5 | sgk_ocr | 2 | 100% | 100% | 100% | thứ tự làm phép tính khi biểu thức có ngoặc tròn, ngoặc vuông, ngoặc nhọn |
| q6 | sgk_ocr | 3 | 100% | 100% | 33,3% | xét một tổng có chia hết cho một số không mà không cần tính tổng |
| q7 | sgk_ocr | 3 | 100% | 100% | 100% | nhận biết số chia hết cho 3, cho 9 qua tổng các chữ số |
| q8 | sgk_ocr | 2 | 50% | 50% | 50% | phân biệt số nguyên tố và hợp số |
| q9 | sgk_ocr | 3 | 100% | 100% | 100% | tìm ước chung và bội chung của hai số |
| q10 | de_cuong | 2 | 100% | 100% | 100% | bài toán mua bán có lãi lỗ tính theo phần trăm giá vốn |
| q11 | de_cuong | 2 | 100% | 100% | 100% | làm tròn số thập phân đến hàng phần mười, phần trăm |
| q12 | de_cuong | 4 | 75% | 50% | 75% | trung điểm của đoạn thẳng và cách tính độ dài đoạn thẳng |
| q13 | de_cuong | 4 | 75% | 100% | 100% | nhận dạng góc nhọn, góc vuông, góc tù, góc bẹt dựa vào số đo |
| q14 | de_cuong | 2 | 100% | 100% | 100% | câu trắc nghiệm về các kết quả có thể xảy ra khi tung đồng xu hoặc gieo xúc xắc |
| q15 | de_cuong | 1 | 100% | 100% | 100% | những kiến thức trọng tâm cần ôn thi cuối học kì 2 môn toán lớp 6 |

q8 đứng yên ở 50% với cả hai model. Riêng Qwen làm Recall@10 của q8 từ 100% xuống 50%. bge giữ q8 ở 100% tại @10, nhưng Recall@10 của q6 từ 100% xuống 66,7%.
