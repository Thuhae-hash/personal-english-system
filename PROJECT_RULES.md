# PROJECT RULES – PERSONAL ENGLISH LEARNING SYSTEM

## 1. Mục tiêu sản phẩm (Product Objectives)

- Xây dựng hệ thống học tiếng Anh toàn diện cho người học trình độ khởi đầu A1–A2 hướng tới IELTS Band 7.0+.
- Kết nối chặt chẽ 3 lớp: LEARN (Nền tảng) → PRACTICE (IELTS 4 kỹ năng) → ANALYZE & IMPROVE (Phân tích bằng chứng, lưu sổ tay, ôn tập lặp lại).
- Cá nhân hóa kế hoạch hằng ngày theo năng lực thực tế, quỹ thời gian (~120 phút/ngày) và điểm yếu trọng tâm.

## 2. Nguyên tắc thiết kế (Design Principles)

- Phong cách tối giản, học thuật, bình tĩnh và tập trung; tránh gamification trẻ em (không đặt XP/streak làm trọng tâm).
- Bảng màu chuẩn: Primary `#4056A1`, Background `#F7F8FC`, Surface `#FFFFFF`, Text `#202938`, Success `#16866A`, Warning `#C58A26`, Danger `#C64D4D`.
- Giải thích bằng tiếng Việt rõ ràng, ví dụ có dịch nghĩa và phân tích cấu trúc; nội dung học kích thước 15–17px dễ đọc.
- Mọi nút hiển thị phải hoạt động thực chất; các tính năng thuộc Phase sau phải gắn nhãn trạng thái trung thực (`Pending Phase 3/4` hoặc `Not Supported Under Free Tier`), không làm dữ liệu giả.

## 3. Kiến trúc kỹ thuật (Technical Architecture)

- React + TypeScript + Vite; tách biệt rõ `src/components/`, `src/pages/`, `src/services/`, `src/content/`, `src/types/`.
- Không dồn toàn bộ ứng dụng vào một file hoặc một component lớn.
- Mọi dữ liệu người học quan trọng lưu trong IndexedDB (Phase 1) và đồng bộ lên Cloud Firestore theo `uid` (Phase 2). Không phụ thuộc vào `localStorage` cho dữ liệu học tập chính.

## 4. Ràng buộc Free-Tier (Strict Spark Plan Restrictions)

- Chỉ sử dụng: Firebase Hosting (Spark), Firebase Auth (Google Sign-In), Cloud Firestore (Spark), App Check, Firebase AI Logic (Gemini Developer API Free Tier), GitHub Free.
- TUYỆT ĐỐI KHÔNG bật Cloud Billing, không nâng cấp Blaze, không dùng Cloud Functions, Cloud Run, App Hosting trả phí hay model AI trả phí.
- Do gói Spark không hỗ trợ Firebase Cloud Storage, file ghi âm Speaking chỉ lưu cục bộ trong IndexedDB (kèm tùy chọn tải về máy), không đẩy file âm thanh nặng lên Firestore.
- Khi quota AI miễn phí cạn kiệt, dừng tác vụ AI tự động, thông báo rõ cho người dùng và chuyển sang Mode 2 (External Gemini Workflow).

## 5. Quy tắc bảo toàn dữ liệu (Data Preservation Requirements)

- Không bao giờ ghi đè các bài viết Writing hoặc bài nói Speaking cũ; mỗi lần nộp tạo một bản ghi có ID và timestamp riêng.
- Không xóa lỗi khỏi Error Bank chỉ vì sửa đúng một lần; theo dõi số lần lặp lại và trạng thái ôn tập.
- Mọi dữ liệu có `schemaVersion`; hỗ trợ xuất/nhập JSON có kiểm tra hợp lệ trước khi khôi phục.
- Hỗ trợ nhập trực tiếp dữ liệu sao lưu từ Demo v1 (`ielts_personal_studio_v1`).

## 6. Nguyên tắc đánh giá AI (AI Assessment Requirements)

- Không chấm điểm hoặc nhận xét chung chung thiếu bằng chứng.
- Phân biệt rõ lỗi thật (`Incorrect`), diễn đạt chưa tự nhiên (`Unnatural`) và gợi ý phong cách (`Style Suggestion`).
- Điểm IELTS luôn gắn nhãn ước lượng thực hành (`AI-estimated practice score`), không gán band giả khi chưa đủ dữ liệu.
- Không suy luận điểm Pronunciation nếu không phân tích được audio thật.

## 7. Quy ước lập trình (Coding Conventions)

- Sử dụng TypeScript nghiêm ngặt, đặt tên rõ nghĩa theo domain học tập.
- Luôn xử lý đủ trạng thái UI: Loading, Empty, Error, Success.
- Bảo vệ dữ liệu đầu vào người dùng trước khi lưu và hiển thị.

## 8. Quy trình phát triển (Development Workflow)

- Tuân thủ 4 Phase tuần tự; cập nhật `CHANGELOG.md` sau mỗi mốc hoàn thành.
- Kiểm thử giao diện Desktop/Mobile, lưu trữ bền vững và sao lưu/khôi phục sau mỗi Phase.
