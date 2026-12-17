# V1 MVP — Tạo đề thi từ PDF bằng prompt

Ngày chốt: 2026-12-11.

## Goal

- Giáo viên upload 1 hoặc nhiều file PDF, gõ **1 prompt tự do**, và nhận về **1 bài exam trắc nghiệm** đã lưu được.
- Prompt **thay thế** form cũ (`numQuestions` + `easy/medium/hard`). Agent tự suy ra số câu, độ khó, chủ đề từ prompt.
- Nếu prompt chưa rõ, agent hỏi lại **1 vòng duy nhất** bằng một "ask tool" (giống `AskUserQuestion` của Claude Code), rồi mới tạo đề.
- Ngoài phạm vi V1: thu tiền, chat nhiều vòng, sửa đề bằng chat, tạo slide bằng prompt.

## Người dùng và tiền

| Câu hỏi | Quyết định V1 |
|---|---|
| Ai dùng | Giáo viên THPT/THCS, trung tâm luyện thi, gia sư (Việt Nam) |
| Nỗi đau chính | Soạn đề kiểm tra từ tài liệu riêng mất nhiều thời gian. Form cũ bắt phải tự chia số câu theo độ khó |
| Ai trả tiền | Chưa thu tiền ở V1. Mục tiêu là kiểm tra nhu cầu |
| Credits | Giữ module `credits` chỉ để **giới hạn số lần dùng** (`assertWithinQuota`), không bán |

## Luồng người dùng (V1)

1. Giáo viên vào UploadHub, upload PDF (luồng upload + Qdrant như hiện tại).
2. Gõ prompt. Ví dụ: "Tạo 20 câu trắc nghiệm chương 2, khoảng 30% câu khó, tập trung phần hàm số".
3. Bấm **Tạo đề**. Agent đọc prompt + nội dung PDF liên quan.
4. Hai trường hợp:
   - Prompt đủ rõ → tạo đề ngay, không hỏi.
   - Prompt chưa rõ → hiện **Ask panel**: tối đa 4 câu hỏi, mỗi câu 2–4 lựa chọn + ô "Khác" để gõ tự do.
5. Giáo viên trả lời 1 lần → agent tạo đề (trang Generating, có progress như hiện tại).
6. Trang Review: giáo viên xem, sửa, duyệt câu hỏi, rồi lưu thành Exam (luồng hiện tại).

## Ask tool — quy tắc

- Chỉ **1 vòng hỏi**, và chỉ **trước khi tạo đề**. Không hỏi giữa lúc đang tạo.
- Tối đa **4 câu hỏi**. Mỗi câu có 2–4 lựa chọn, luôn có thêm "Khác" (gõ tự do).
- Mỗi câu hỏi có 1 lựa chọn **"(Đề xuất)"** đặt đầu tiên. Giáo viên chỉ cần bấm "Dùng đề xuất" là xong.
- Agent chỉ hỏi những thứ **thay đổi đề nhiều**: số câu, độ khó, phạm vi chương/chủ đề, ngôn ngữ câu hỏi.
- Agent **không hỏi** những thứ đã có trong prompt, hoặc có mặc định hợp lý.
- Sau vòng hỏi, chỗ nào vẫn còn thiếu thì agent dùng mặc định. Đề kết quả phải ghi rõ agent đã giả định những gì.

## Hướng kỹ thuật (tóm tắt, chưa phải plan)

- Thêm 1 bước **"hiểu prompt"** trước pipeline hiện tại. Bước này trả về một `ExamSpec` có cấu trúc:

```ts
interface ExamSpec {
  numQuestions: number;                 // 5–50, giống MIN/MAX_QUESTIONS hiện tại
  difficultyDist: { easy: number; medium: number; hard: number }; // tổng = numQuestions
  focus?: string;                       // chủ đề / chương, dùng cho retrieval
  language: 'vi' | 'en';
  assumptions: string[];                // những gì agent tự giả định
}
```

- Nếu chưa đủ thông tin, bước này trả về `questions[]` (dữ liệu cho Ask panel) thay vì `ExamSpec`.
- Pipeline LangGraph hiện tại (`question-generation-graph.service.ts`) **giữ nguyên đầu vào**: nhận `numQuestions`, `difficultyDist`, `focus` từ `ExamSpec`.
  - Why: dùng lại phần retrieval (Qdrant) và validate đã chạy được. Rủi ro thấp hơn viết lại.
  - Reranker local và PhoBERT đã bị bỏ (2026-12-11). Độ khó lấy từ nhãn của Gemini.
- Dùng structured output của Gemini (JSON schema) cho cả `ExamSpec` và `questions[]`, rồi validate bằng `class-validator` / zod.
- Token của bước "hiểu prompt" cũng ghi vào `TokenUsageLog`, giống bước tạo câu hỏi.

## Mặc định (đề xuất, có thể đổi)

| Thiếu thông tin | Mặc định |
|---|---|
| Số câu | 10 |
| Độ khó | 40% dễ, 40% trung bình, 20% khó |
| Phạm vi | Toàn bộ file PDF đã chọn |
| Ngôn ngữ | Theo ngôn ngữ của prompt |
| Loại câu | Trắc nghiệm 1 đáp án đúng (A–D), như hiện tại |

## Xong khi (tiêu chí nghiệm thu V1)

1. Prompt rõ ("Tạo 20 câu chương 2, 30% khó") → **không** hiện Ask panel. Đề có đúng 20 câu, ~6 câu khó.
2. Prompt mơ hồ ("Tạo đề kiểm tra") → hiện Ask panel với 1–4 câu hỏi. Trả lời xong → tạo được đề đúng theo câu trả lời.
3. Bấm "Dùng đề xuất" cho mọi câu → tạo được đề theo mặc định.
4. Prompt xin quá giới hạn (ví dụ 200 câu) → agent hỏi lại hoặc giới hạn về 50, và báo cho giáo viên.
5. Prompt hỏi chủ đề không có trong PDF → agent hỏi lại hoặc báo rõ, không tự bịa câu hỏi ngoài tài liệu.
6. Form cũ (số câu + 3 ô độ khó) không còn trên UploadHub. Tab tạo slide không bị ảnh hưởng.
7. Đề tạo xong đi qua trang Review và lưu thành Exam như luồng hiện tại.
8. Backend: unit test cho bước "hiểu prompt" (mock LLM): prompt rõ → `ExamSpec`, prompt mơ hồ → `questions[]`, JSON lỗi → báo lỗi rõ ràng.
9. `yarn build` + lint + test của `backend` và `website` đều qua.

## Đo lường (để biết V1 có ổn không)

- % lần tạo đề thành công (job `DONE` / tổng job).
- % prompt cần hỏi lại, và số câu hỏi trung bình mỗi lần.
- % câu hỏi giáo viên giữ lại ở trang Review mà không sửa.
- Thời gian từ lúc bấm "Tạo đề" đến lúc có đề.
- Có thể dùng một bộ prompt mẫu (rõ / mơ hồ / quá giới hạn / ngoài PDF) làm **eval set** cho bước "hiểu prompt".

## Rủi ro

- **Prompt injection** (lệnh ẩn trong nội dung PDF hoặc prompt làm agent làm sai việc): bước "hiểu prompt" chỉ được trả `ExamSpec` hoặc `questions[]` theo schema. Không có tool nào khác.
- **Agent hỏi quá nhiều** làm giáo viên khó chịu: giới hạn 4 câu, luôn có lựa chọn đề xuất.
- **Số câu theo độ khó không khớp** khi agent chia %: làm tròn trong code, không để LLM tự cộng.
- **Model embedding Gemini**: `text-embedding-004` có thể đã bị Google ngừng. Cần kiểm tra trước khi đưa dữ liệu thật vào Qdrant.
- **Tests backend hiện tại**: 5/7 suite đang fail do thiếu provider trong spec (lỗi có sẵn). Nên sửa trước để có test làm nền.

## Tính năng sau V1: Nguồn (chunk) của câu hỏi được tạo

Trạng thái: **đã làm** ngày 2026-12-17 (commit `2ebe7ca`). Đặc tả gốc ghi ngày 2026-12-15, bên dưới giữ nguyên để tham khảo.

Khi làm đã chốt khác đặc tả gốc:

- Lưu `Question.sourceInfo Json?` (và trong `GenerationJob.result`): `refs` (0–2, mỗi ref có `fileName`, `pageStart`/`pageEnd`, nội dung chunk chụp lại, `quote`) và `original` (câu hỏi lúc tạo). Không có API `GET /chunks/:chunkId`.
- Số trang: trang vật lý của file PDF (bắt đầu từ 1), giữ lại ở bước trích xuất và chia chunk.
- Giáo viên sửa câu hỏi: giữ nguồn, popover hiện "đã sửa".
- File xuất PDF/DOCX: không kèm nguồn.
- So câu trích: chuẩn hóa Unicode NFC, bỏ dấu `*`, `_`, `` ` ``, gộp khoảng trắng; lưu đoạn cắt đúng từ chunk.
- Upload cũ không có số trang: phải xử lý lại file. Không backfill.
- Chỉ làm trên `website-v2`.

### Mục tiêu

- Mỗi câu hỏi được tạo hiện đoạn tài liệu (chunk) mà nó dựa vào.
- Giáo viên kiểm tra nhanh câu hỏi có đúng với tài liệu không, và bắt được câu hỏi bịa (hallucination).

### Ai thấy

- Giáo viên, ở trang Review và trang ExamDetail.
- Học sinh **không bao giờ** thấy nguồn.

### Giao diện

- Mỗi thẻ câu hỏi có nút **"Nguồn"**. Bấm vào thì mở popover (hoặc sheet trên màn hình nhỏ).
- Popover hiện:
  - tên file PDF và chương;
  - nội dung chunk, có tô sáng câu trích (`sourceQuote`);
  - "Không có nguồn" khi câu hỏi không có nguồn hợp lệ.
- Thẻ câu hỏi trong `website-v2` (Review, ExamDetail) chừa chỗ cho nút này từ bây giờ.

### Code hiện có (đã kiểm tra)

- Payload trong Qdrant có `chunkId` = `${pdfUploadId}_chunk_${index}`, `content`, `chapter`, `pdfUploadId` (`backend/src/qdrant/qdrant.service.ts`). Không có số trang.
- `RetrievedChunk.chunkId` là optional: các point cũ không có (`backend/src/exam-generation/types/question.types.ts`).
- `GeneratedQuestion` **chưa có** trường nguồn. Gemini nhận một lô chunk nhưng không nói câu nào dùng chunk nào.
- `Question.chunkId` trong Prisma là khóa ngoại tới `TextbookChunk.id` (uuid của Postgres). Đây là loại id khác với `chunkId` của Qdrant, nên không lưu thẳng id Qdrant vào đó được.

### Hướng kỹ thuật

- Khi tạo câu hỏi:
  - Đánh số chunk trong prompt: `[C1]`, `[C2]`, …
  - Thêm vào JSON schema của Gemini: `sourceChunkIds: string[]` (1–2 phần tử) và `sourceQuote?: string` (tối đa 200 ký tự).
  - Code đổi `C1…` về `chunkId` thật.
- Kiểm tra trong code (không tin LLM):
  - id không nằm trong danh sách chunk đã gửi → bỏ;
  - `sourceQuote` không phải chuỗi con của nội dung chunk → bỏ.
  - Không bao giờ đoán nguồn.

```ts
interface QuestionSourceRef {
  chunkId: string;        // `${pdfUploadId}_chunk_${index}`
  pdfUploadId: string;
  chunkIndex: number;
  quote?: string;         // chuỗi con chính xác của nội dung chunk
}
// GeneratedQuestion thêm: sourceRefs: QuestionSourceRef[]   // có thể rỗng
```

- Lưu trữ (**chưa chốt**): thêm `Question.sourceRefs Json?`, thay vì dùng khóa ngoại `chunkId` hiện tại.
- API: `GET /chunks/:chunkId` trả về nội dung chunk. Chỉ chủ của bản upload được đọc.

### Xong khi

1. Ít nhất 90% câu hỏi mới có ít nhất 1 nguồn hợp lệ.
2. Popover nguồn mở trong dưới 1 giây.
3. Mọi `quote` đều là chuỗi con chính xác của chunk (có unit test).
4. Học sinh gọi `GET /chunks/:chunkId` → bị từ chối.

### Đo lường

- % câu hỏi có nguồn.
- Số lần giáo viên mở "Nguồn" trên mỗi đề.

### Câu hỏi còn mở

- Số trang: cần giữ lại số trang ở bước OCR/chia chunk.
- Giáo viên sửa câu hỏi rồi thì có giữ nguồn không?
- File xuất PDF/DOCX có kèm nguồn không?

### Rủi ro

- Thêm token output cho mỗi câu hỏi.
- Point Qdrant cũ không có `chunkId` → cần ingest lại (đã có `yarn eval:reingest`).
