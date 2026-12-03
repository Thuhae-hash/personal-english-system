# DATABASE SCHEMA (v1.0)

`CURRENT_SCHEMA_VERSION = 1`

## 1. Lưu trữ cục bộ (IndexedDB: `PersonalEnglishLearningDB`)

- `meta`: Lưu `schemaVersion`, `lastUpdatedAt`, `syncStatus`.
- `userProfile`: Cấu hình người học (trình độ A1–A2, mục tiêu 7.0, điểm mục tiêu từng kỹ năng, loại hình Academic/General, quỹ thời gian/ngày, số ngày/tuần, ngày dự thi, giọng UK/US, ngôn ngữ giải thích, mức chi tiết lý thuyết, cường độ ôn).
- `lessonProgress`: Tiến độ từng bài học (`not_started | in_progress | completed | needs_review | mastered`), điểm quiz gần nhất, thời gian học.
- `vocabulary`: Sổ tay từ vựng (`Vocabulary Notebook`) kèm ngữ cảnh gốc (`originalSource`), lịch sử ôn và lịch hẹn SRS.
- `grammarNotebook`: Sổ tay cấu trúc ngữ pháp lưu từ bài học hoặc phản hồi sửa lỗi.
- `dailyPlans`: Kế hoạch học tập theo ngày (`YYYY-MM-DD`), danh sách nhiệm vụ, lý do đề xuất, thời lượng dự kiến/thực tế, trạng thái (`pending | in_progress | completed | rescheduled | skipped`).
- `errorBank` _(sẵn sàng schema cho Phase 4)_: Tập hợp lỗi từ mọi kỹ năng, số lần lặp, liên kết bài học.
- `attempts` _(sẵn sàng schema cho Phase 3–4)_: Lưu riêng từng lần làm Reading, Listening, Writing, Speaking (không ghi đè bản cũ).
- `assessments` _(sẵn sàng schema cho Phase 4)_: Lưu lịch sử phản hồi AI (Mode 1 & Mode 2) kèm bằng chứng và confidence.
- `audioBlobs` _(Phase 3)_: Lưu cục bộ bản thu âm Speaking (vì Firebase Spark không có Cloud Storage).

## 2. Cấu trúc Cloud Firestore dự kiến (Phase 2)

Mọi dữ liệu người dùng nằm dưới nhánh `users/{uid}/...` và được bảo vệ bởi Security Rules (`request.auth.uid == uid`):

- `users/{uid}/profile/main`
- `users/{uid}/lessonProgress/{lessonId}`
- `users/{uid}/vocabulary/{vocabId}`
- `users/{uid}/grammarNotes/{noteId}`
- `users/{uid}/dailyPlans/{dateKey}`
- `users/{uid}/errorBank/{errorId}`
- `users/{uid}/attempts/{attemptId}`
- `users/{uid}/assessments/{assessmentId}`
