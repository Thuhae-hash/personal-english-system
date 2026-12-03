# AI ASSESSMENT RULES

## 1. Hai chế độ hoạt động (Dual AI Modes)

- **Mode 1 – Integrated AI (Phase 4):** Gọi trực tiếp qua Firebase AI Logic (Gemini Developer API Free Tier). Khi hết hạn mức miễn phí, dừng tác vụ và thông báo chuyển sang Mode 2. Không tự động chuyển model trả phí.
- **Mode 2 – External Gemini (Phase 4):** Tạo Prompt chuẩn có yêu cầu định dạng JSON rõ ràng để người học copy sang web Gemini bên ngoài, sau đó dán kết quả trả về vào hệ thống (có bước kiểm tra cấu trúc hợp lệ trước khi lưu).

## 2. Cấu trúc phản hồi bắt buộc

Mọi phản hồi AI phải tuân thủ cấu trúc dữ liệu thống nhất gồm:

1. Assessment Result (kèm nhãn `AI-estimated practice score`).
2. Evidence (trích dẫn câu gốc / đoạn văn / dòng transcript).
3. Explanation (tiếng Việt dễ hiểu cho trình độ hiện tại).
4. Corrections & Alternative Expressions.
5. Related Knowledge (liên kết ngược tới bài học trong English Foundation).
6. Recommended Practice.
7. Confidence Level (`high | medium | low`) và Missing Evidence / Assessment Limitations.

## 3. Phân loại nhận xét

- `Incorrect`: Sai ngữ pháp, chính tả hoặc sai thông tin.
- `Inaccurate`: Diễn đạt chưa chuẩn xác về nghĩa.
- `Unnatural`: Đúng ngữ pháp nhưng người bản xứ ít dùng trong ngữ cảnh đó.
- `Inappropriate`: Sai văn phong (ví dụ dùng văn nói quá suồng sã trong Task 2).
- `Weak Development`: Ý còn mỏng, thiếu giải thích/ví dụ.
- `Repetitive`: Lặp từ hoặc lặp ý.
- `Acceptable Alternative`: Cách diễn đạt khác vẫn đúng (không ép sửa theo bài mẫu).
- `Style Suggestion`: Gợi ý nâng cấp phong cách, không tính là lỗi sai.

## 4. Quy tắc đặc thù cho Writing & Speaking

- **Writing:** Task 1 và Task 2 chấm riêng theo 4 tiêu chí. Khi gộp ước lượng điểm Writing chung, Task 2 có trọng số gấp đôi Task 1: `(Task1 + 2 * Task2) / 3`. Không thay thế câu đúng đơn giản bằng từ vựng phức tạp một cách máy móc.
- **Speaking:** Không đánh giá tiêu chí Pronunciation chỉ dựa trên văn bản transcript. Nếu hệ thống không phân tích được dữ liệu âm thanh thật, bắt buộc ghi trạng thái Pronunciation là `Not Assessed`.
