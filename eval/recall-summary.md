# Kết quả Recall@3, @5, @10

Nguồn số liệu: `eval/results/2026-12-11T09-03-04-621Z.json`.

- Retriever: `dense` (`ChapterRetrievalService.retrieveChunksByUploadIds`)
- Embedding: `gemini-embedding-2`
- Số câu: 15 (9 `sgk_ocr`, 6 `de_cuong`)

Recall@k của một câu là tỉ lệ chunk đúng của câu đó nằm trong top k. Số bên dưới là trung bình cộng các câu, mỗi câu một phiếu, làm tròn 1 chữ số thập phân.

## Trung bình toàn bộ

| Số câu | Recall@3 | Recall@5 | Recall@10 |
| ---: | ---: | ---: | ---: |
| 15 | 74,4% | 86,7% | 98,3% |

## Theo nguồn

| Nguồn | Số câu | Recall@3 | Recall@5 | Recall@10 |
| --- | ---: | ---: | ---: | ---: |
| `sgk_ocr` | 9 | 68,5% | 83,3% | 100% |
| `de_cuong` | 6 | 83,3% | 91,7% | 95,8% |

## Từng câu

| Câu | Nguồn | Chunk đúng | Recall@3 | Recall@5 | Recall@10 | Query |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| q1 | sgk_ocr | 2 | 100% | 100% | 100% | các cách viết một tập hợp và kí hiệu thuộc, không thuộc |
| q2 | sgk_ocr | 3 | 33,3% | 33,3% | 100% | các tính chất của phép cộng và phép nhân số tự nhiên để tính nhanh |
| q3 | sgk_ocr | 3 | 66,7% | 66,7% | 100% | phép chia hết và chia có dư, số dư phải nhỏ hơn số chia |
| q4 | sgk_ocr | 2 | 100% | 100% | 100% | quy tắc nhân và chia hai lũy thừa có cùng cơ số |
| q5 | sgk_ocr | 2 | 100% | 100% | 100% | thứ tự làm phép tính khi biểu thức có ngoặc tròn, ngoặc vuông, ngoặc nhọn |
| q6 | sgk_ocr | 3 | 33,3% | 100% | 100% | xét một tổng có chia hết cho một số không mà không cần tính tổng |
| q7 | sgk_ocr | 3 | 33,3% | 100% | 100% | nhận biết số chia hết cho 3, cho 9 qua tổng các chữ số |
| q8 | sgk_ocr | 2 | 50% | 50% | 100% | phân biệt số nguyên tố và hợp số |
| q9 | sgk_ocr | 3 | 100% | 100% | 100% | tìm ước chung và bội chung của hai số |
| q10 | de_cuong | 2 | 100% | 100% | 100% | bài toán mua bán có lãi lỗ tính theo phần trăm giá vốn |
| q11 | de_cuong | 2 | 100% | 100% | 100% | làm tròn số thập phân đến hàng phần mười, phần trăm |
| q12 | de_cuong | 4 | 50% | 75% | 75% | trung điểm của đoạn thẳng và cách tính độ dài đoạn thẳng |
| q13 | de_cuong | 4 | 50% | 75% | 100% | nhận dạng góc nhọn, góc vuông, góc tù, góc bẹt dựa vào số đo |
| q14 | de_cuong | 2 | 100% | 100% | 100% | câu trắc nghiệm về các kết quả có thể xảy ra khi tung đồng xu hoặc gieo xúc xắc |
| q15 | de_cuong | 1 | 100% | 100% | 100% | những kiến thức trọng tâm cần ôn thi cuối học kì 2 môn toán lớp 6 |

q12 là câu duy nhất chưa đạt 100% ở Recall@10: 3/4 chunk đúng nằm trong top 10, chunk còn lại nằm ngoài top 20.
