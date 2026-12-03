# CHANGELOG

## [Phase 3 - Completed] - 2026-12-03
### Added
- Bổ sung hệ thống **IELTS Learning** (chiến thuật 4 kỹ năng trước khi thực hành).
- Hoàn thiện **Reading**: Academic & General Training, 6 dạng câu hỏi, highlight vàng, đánh dấu đoạn, lưu từ trực tiếp kèm nguồn bài & đoạn, giải thích bằng chứng & đáp án nhiễu.
- Hoàn thiện **Listening**: Audio mô phỏng & mở tệp MP3 cá nhân, ẩn Transcript ở chế độ thi, phân loại 8 nhóm lỗi sai (không tự tạo timestamp giả).
- Hoàn thiện **Writing**: Academic (Charts, Maps/Process) & General Training (Letters) + Task 2, Planning Notes, Save Draft, nộp không ghi đè bản cũ, chế độ Rewrite & so sánh 2 bản.
- Hoàn thiện **Speaking**: Part 1–3, đồng hồ chuẩn bị/nói, thu âm lưu cục bộ bằng IndexedDB (`audioStorageService.ts` — tuân thủ Spark Plan), cảnh báo minh bạch Pronunciation chưa đánh giá.
- Hoàn thiện **Practice Library**, **Mock Tests** và **Study History** (phát lại bản thu âm & so sánh 2 lần làm).
## [Phase 2 - Completed] - 2026-12-03

### Added

- Tích hợp Firebase Authentication (Google Sign-In + `browserLocalPersistence`).
- Tích hợp Cloud Firestore (Spark Plan) với bộ nhớ đệm offline (`persistentLocalCache`).
- Tạo `firestore.rules` (chỉ đọc/ghi theo `uid` và chặn ghi đè `attempts`/`assessments`), `firestore.indexes.json`, `firebase.json` (Firebase Hosting Spark).
- Hỗ trợ tùy chọn Firebase App Check (reCAPTCHA v3) qua biến môi trường.
- Xây dựng cơ chế đồng bộ hai chiều an toàn IndexedDB ↔ Firestore kèm hàng đợi offline (`syncService.ts`).
- Cập nhật giao diện Topbar & Settings hiển thị trạng thái kết nối và đồng bộ đa thiết bị.

## [Phase 1 - Completed] - 2026-12-01

### Added

- Thiết lập bộ tài liệu chuẩn dự án (`README.md`, `PROJECT_RULES.md`, `DATABASE_SCHEMA.md`, `AI_ASSESSMENT_RULES.md`, `CHANGELOG.md`).
- Thiết lập kiến trúc React + TypeScript tách biệt `types / services / content / components / pages`.
- Xây dựng Design System học thuật (`#4056A1`, `#F7F8FC`, typography `Inter` / `Be Vietnam Pro`).
- Xây dựng hệ thống lưu trữ bền vững bằng IndexedDB kèm `schemaVersion = 1`.
- Tích hợp công cụ chuyển đổi dữ liệu (Migrator) từ file sao lưu Demo v1 (`ielts_personal_studio_v1`).
- Triển khai các phân hệ Core Learning: Dashboard, My Learning Path (6 Stages), English Foundation (cấu trúc 15 phần cho A1–A2), Vocabulary Notebook, Grammar Notebook, Daily Study Planner và Settings & Data Management.
