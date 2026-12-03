import React, { useEffect, useMemo, useState } from 'react';
import { Volume2, BookmarkPlus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import type {
  AppDatabaseState,
  CefrLevel,
  FoundationCategory,
  FoundationLesson,
  LessonProgressRecord,
  PracticeQuestion,
} from '../types';
import {
  CURRICULUM_CATALOGUE,
  FOUNDATION_LESSONS,
} from '../content/foundationCurriculum';
import { speakEnglish } from '../services/plannerEngine';

interface EnglishFoundationPageProps {
  state: AppDatabaseState;
  selectedLessonId?: string;
  onSelectLesson: (id: string | undefined) => void;
  onUpdateProgress: (lessonId: string, record: LessonProgressRecord) => void;
  onSaveGrammarNote: (lesson: FoundationLesson) => void;
  onQuickSaveVocab: (
    word: string,
    meaningVi: string,
    exampleSentence: string,
    sourceTitle: string
  ) => void;
}

export const EnglishFoundationPage: React.FC<EnglishFoundationPageProps> = ({
  state,
  selectedLessonId,
  onSelectLesson,
  onUpdateProgress,
  onSaveGrammarNote,
  onQuickSaveVocab,
}) => {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [catFilter, setCatFilter] = useState<'ALL' | FoundationCategory>('ALL');
  const [showCatalogue, setShowCatalogue] = useState(false);

  const [guidedAnswers, setGuidedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [guidedChecked, setGuidedChecked] = useState(false);
  const [indepAnswers, setIndepAnswers] = useState<Record<string, number>>({});
  const [indepChecked, setIndepChecked] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const [quickWord, setQuickWord] = useState('');
  const [quickMeaning, setQuickMeaning] = useState('');

  const activeLesson = useMemo(
    () => FOUNDATION_LESSONS.find((l) => l.id === selectedLessonId),
    [selectedLessonId]
  );

  useEffect(() => {
    setGuidedAnswers({});
    setGuidedChecked(false);
    setIndepAnswers({});
    setIndepChecked(false);
    setFeedbackMsg('');
  }, [selectedLessonId]);

  const filteredLessons = useMemo(() => {
    return FOUNDATION_LESSONS.filter((l) => {
      const matchText =
        !search.trim() ||
        l.title.toLowerCase().includes(search.toLowerCase()) ||
        l.moduleTitle.toLowerCase().includes(search.toLowerCase());
      const matchLevel = levelFilter === 'ALL' || l.level === levelFilter;
      const matchCat = catFilter === 'ALL' || l.category === catFilter;
      return matchText && matchLevel && matchCat;
    });
  }, [search, levelFilter, catFilter]);

  const calcScore = (
    questions: PracticeQuestion[],
    answers: Record<string, number>
  ) => {
    if (questions.length === 0) return 100;
    let ok = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) ok++;
    });
    return Math.round((ok / questions.length) * 100);
  };

  const handleCheckGuided = () => {
    if (!activeLesson) return;
    setGuidedChecked(true);
    const pct = calcScore(activeLesson.guidedPractice, guidedAnswers);
    const prev = state.lessonProgress[activeLesson.id];
    onUpdateProgress(activeLesson.id, {
      lessonId: activeLesson.id,
      status: prev?.status === 'mastered' ? 'mastered' : 'in_progress',
      guidedScorePct: pct,
      independentScorePct: prev?.independentScorePct ?? null,
      timeSpentMinutes: (prev?.timeSpentMinutes || 0) + 10,
      markedForReview: prev?.markedForReview || false,
      lastStudiedAt: new Date().toISOString(),
    });
  };

  const handleCheckIndependent = () => {
    if (!activeLesson) return;
    setIndepChecked(true);
    const pct = calcScore(activeLesson.independentPractice, indepAnswers);
    const prev = state.lessonProgress[activeLesson.id];
    const newStatus = pct >= 80 ? 'mastered' : 'needs_review';
    onUpdateProgress(activeLesson.id, {
      lessonId: activeLesson.id,
      status: newStatus,
      guidedScorePct: prev?.guidedScorePct ?? null,
      independentScorePct: pct,
      timeSpentMinutes: (prev?.timeSpentMinutes || 0) + 15,
      markedForReview: pct < 80,
      lastStudiedAt: new Date().toISOString(),
    });
    setFeedbackMsg(
      pct >= 80
        ? `Bạn đạt ${pct}% — Bài học đã được đánh dấu Thành thạo (Mastered)!`
        : `Bạn đạt ${pct}% (< 80%) — Hệ thống đánh dấu "Cần ôn lại" để bạn xem kỹ lý thuyết và làm lại.`
    );
  };

  if (activeLesson) {
    const idx = FOUNDATION_LESSONS.findIndex((l) => l.id === activeLesson.id);
    const prevLesson = idx > 0 ? FOUNDATION_LESSONS[idx - 1] : null;
    const nextLesson =
      idx < FOUNDATION_LESSONS.length - 1 ? FOUNDATION_LESSONS[idx + 1] : null;
    const progress = state.lessonProgress[activeLesson.id];

    return (
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <button
            className="btn btn-sm"
            onClick={() => onSelectLesson(undefined)}
          >
            <ArrowLeft size={15} /> Quay lại danh sách bài học
          </button>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {activeLesson.keyGrammarNote && (
              <button
                className="btn btn-sm btn-primary"
                onClick={() => {
                  onSaveGrammarNote(activeLesson);
                  setFeedbackMsg(
                    'Đã lưu cấu trúc bài này vào Grammar Notebook!'
                  );
                }}
              >
                <BookmarkPlus size={14} /> Lưu vào Grammar Notebook
              </button>
            )}
            {prevLesson && (
              <button
                className="btn btn-sm"
                onClick={() => onSelectLesson(prevLesson.id)}
              >
                ← Bài trước
              </button>
            )}
            {nextLesson && (
              <button
                className="btn btn-sm"
                onClick={() => onSelectLesson(nextLesson.id)}
              >
                Bài tiếp →
              </button>
            )}
          </div>
        </div>

        {feedbackMsg && (
          <div
            className="notice-box success"
            style={{
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={18} /> <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Header & 1-3: Overview, Objectives, Prerequisites */}
        <div className="card">
          <div
            style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
              marginBottom: '8px',
            }}
          >
            <span className="badge">{activeLesson.level}</span>
            <span className="badge badge-neutral">
              {activeLesson.moduleCode}: {activeLesson.moduleTitle}
            </span>
            <span className="badge badge-neutral">
              {activeLesson.estimatedMinutes} phút
            </span>
            {progress?.status === 'mastered' && (
              <span className="badge badge-success">Mastered</span>
            )}
          </div>
          <h1 className="page-title">{activeLesson.title}</h1>
          <p style={{ marginTop: '10px' }}>
            <strong>1. Tổng quan (Overview):</strong> {activeLesson.overview}
          </p>

          <div className="grid-2" style={{ marginTop: '16px' }}>
            <div className="notice-box">
              <strong>2. Mục tiêu bài học (Objectives):</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
                {activeLesson.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
            <div className="notice-box">
              <strong>3. Kiến thức cần có trước (Prerequisites):</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
                {activeLesson.prerequisites.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 4-7: Theory, Formulas, Usage, Examples */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '12px' }}>
            4. Giải thích lý thuyết chi tiết (Tiếng Việt)
          </h2>
          {activeLesson.theoryExplanation.map((p, i) => (
            <p key={i} style={{ marginBottom: '10px' }}>
              {p}
            </p>
          ))}

          <div className="notice-box info" style={{ margin: '16px 0' }}>
            <strong>5. Công thức & Cấu trúc cốt lõi:</strong>
            <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
              {activeLesson.formulas.map((f, i) => (
                <li key={i} style={{ fontWeight: 600 }}>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <strong>6. Khi nào & Cách sử dụng (When & How to Use):</strong>
            <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
              {activeLesson.whenAndHow.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>

          <strong>7. Ví dụ minh họa & Phân tích cấu trúc:</strong>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              marginTop: '8px',
            }}
          >
            {activeLesson.examples.map((ex, i) => (
              <div
                key={i}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <strong style={{ color: 'var(--primary-dark)' }}>
                    {ex.en}
                  </strong>
                  <button
                    className="btn btn-sm"
                    onClick={() =>
                      speakEnglish(ex.en, state.profile.preferredAccent)
                    }
                    title="Nghe phát âm"
                  >
                    <Volume2 size={14} /> Nghe
                  </button>
                </div>
                <div style={{ fontSize: '14px', marginTop: '4px' }}>
                  Nghĩa: {ex.vi}
                </div>
                <div
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    marginTop: '2px',
                  }}
                >
                  Phân tích: {ex.structureNote}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 8-10: IELTS Applications, Common Mistakes, Comparisons */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '10px' }}>
            8. Ứng dụng trong IELTS
          </h2>
          <ul style={{ paddingLeft: '18px', marginBottom: '16px' }}>
            {activeLesson.ieltsApplications.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>

          <h2 className="section-heading" style={{ marginBottom: '10px' }}>
            9. Lỗi sai phổ biến của người Việt
          </h2>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            {activeLesson.commonMistakes.map((m, i) => (
              <div key={i} className="notice-box danger">
                <div>
                  ❌ <strong>Sai:</strong>{' '}
                  <span style={{ textDecoration: 'line-through' }}>
                    {m.wrong}
                  </span>
                </div>
                <div>
                  ✅ <strong>Đúng:</strong>{' '}
                  <strong style={{ color: 'var(--success)' }}>{m.right}</strong>
                </div>
                <div style={{ marginTop: '4px', fontSize: '13.5px' }}>
                  Giải thích: {m.explanationVi}
                </div>
              </div>
            ))}
          </div>

          <h2 className="section-heading" style={{ marginBottom: '10px' }}>
            10. So sánh cấu trúc dễ nhầm lẫn
          </h2>
          {activeLesson.comparisons.map((c, i) => (
            <div key={i} className="notice-box">
              <strong>{c.title}:</strong> {c.detailVi}
            </div>
          ))}
        </div>

        {/* 11-13: Guided Practice & Independent Practice + Answer Explanations */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '10px' }}>
            11. Thực hành có hướng dẫn (Guided Practice)
          </h2>
          {activeLesson.guidedPractice.map((q, qi) => (
            <div
              key={q.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '12px',
                marginBottom: '10px',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '8px' }}>
                {qi + 1}. {q.prompt}
              </div>
              {q.options.map((opt, oi) => (
                <label
                  key={oi}
                  style={{
                    display: 'flex',
                    gap: '8px',
                    padding: '5px 0',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name={`gp_${q.id}`}
                    checked={guidedAnswers[q.id] === oi}
                    onChange={() =>
                      setGuidedAnswers((prev) => ({ ...prev, [q.id]: oi }))
                    }
                  />
                  <span>{opt}</span>
                </label>
              ))}
              {guidedChecked && (
                <div
                  className={`notice-box ${
                    guidedAnswers[q.id] === q.correctIndex
                      ? 'success'
                      : 'danger'
                  }`}
                  style={{ marginTop: '8px' }}
                >
                  {guidedAnswers[q.id] === q.correctIndex
                    ? '✅ Chính xác! '
                    : `❌ Chưa đúng (Đáp án: ${q.options[q.correctIndex]}). `}
                  {q.explanationVi}
                </div>
              )}
            </div>
          ))}
          <button
            className="btn btn-sm"
            onClick={handleCheckGuided}
            style={{ marginBottom: '22px' }}
          >
            Kiểm tra Guided Practice
          </button>

          <h2 className="section-heading" style={{ marginBottom: '6px' }}>
            12. Thực hành độc lập (Independent Practice — Điều kiện đạt
            Mastered)
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '12px' }}>
            13. {activeLesson.answerSummaryNote}
          </p>

          {activeLesson.independentPractice.map((q, qi) => (
            <div
              key={q.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '12px',
                marginBottom: '10px',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '8px' }}>
                {qi + 1}. {q.prompt}
              </div>
              {q.options.map((opt, oi) => (
                <label
                  key={oi}
                  style={{
                    display: 'flex',
                    gap: '8px',
                    padding: '5px 0',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name={`ip_${q.id}`}
                    checked={indepAnswers[q.id] === oi}
                    onChange={() =>
                      setIndepAnswers((prev) => ({ ...prev, [q.id]: oi }))
                    }
                  />
                  <span>{opt}</span>
                </label>
              ))}
              {indepChecked && (
                <div
                  className={`notice-box ${
                    indepAnswers[q.id] === q.correctIndex ? 'success' : 'danger'
                  }`}
                  style={{ marginTop: '8px' }}
                >
                  {indepAnswers[q.id] === q.correctIndex
                    ? '✅ Chính xác! '
                    : `❌ Chưa đúng (Đáp án: ${q.options[q.correctIndex]}). `}
                  {q.explanationVi}
                </div>
              )}
            </div>
          ))}
          <button className="btn btn-primary" onClick={handleCheckIndependent}>
            Nộp bài kiểm tra & Cập nhật trạng thái
          </button>
        </div>

        {/* 14-15: Summary, Review Questions & Quick Save Vocab */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '8px' }}>
            14. Tóm tắt kiến thức cốt lõi
          </h2>
          <ul style={{ paddingLeft: '18px', marginBottom: '16px' }}>
            {activeLesson.summary.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>

          <h2 className="section-heading" style={{ marginBottom: '8px' }}>
            15. Câu hỏi tự ôn tập
          </h2>
          <ul style={{ paddingLeft: '18px', marginBottom: '16px' }}>
            {activeLesson.reviewQuestions.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          <div className="notice-box info">
            <strong>
              Lưu nhanh từ mới trong bài vào Vocabulary Notebook (không cần
              chuyển trang):
            </strong>
            <div
              className="grid-3"
              style={{ marginTop: '10px', alignItems: 'end' }}
            >
              <div>
                <label className="field-label">Từ / Cụm từ tiếng Anh</label>
                <input
                  className="input"
                  value={quickWord}
                  onChange={(e) => setQuickWord(e.target.value)}
                  placeholder="VD: convenient"
                />
              </div>
              <div>
                <label className="field-label">Nghĩa tiếng Việt</label>
                <input
                  className="input"
                  value={quickMeaning}
                  onChange={(e) => setQuickMeaning(e.target.value)}
                  placeholder="VD: tiện lợi"
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (!quickWord.trim() || !quickMeaning.trim()) return;
                  onQuickSaveVocab(
                    quickWord.trim(),
                    quickMeaning.trim(),
                    activeLesson.examples[0]?.en || '',
                    activeLesson.title
                  );
                  setQuickWord('');
                  setQuickMeaning('');
                  setFeedbackMsg(
                    `Đã lưu từ "${quickWord.trim()}" vào Vocabulary Notebook kèm nguồn bài học!`
                  );
                }}
              >
                Lưu từ ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">
              English Foundation (Hệ thống kiến thức nền tảng)
            </h1>
            <p className="page-subtitle">
              Mỗi bài học gồm 15 phần chuẩn: Lý thuyết tiếng Việt dễ hiểu, ví dụ
              phân tích, lỗi sai và bài kiểm tra thực chất.
            </p>
          </div>
          <button
            className="btn btn-sm"
            onClick={() => setShowCatalogue((v) => !v)}
          >
            {showCatalogue
              ? 'Ẩn khung chương trình tổng'
              : 'Xem khung 12 Module & 20 Chủ đề'}
          </button>
        </div>

        {showCatalogue && (
          <div className="grid-3" style={{ marginBottom: '18px' }}>
            <div className="notice-box">
              <strong>12 Modules Grammar</strong>
              <ul
                style={{
                  paddingLeft: '16px',
                  marginTop: '6px',
                  fontSize: '13px',
                }}
              >
                {CURRICULUM_CATALOGUE.grammarModules.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="notice-box">
              <strong>20 Chủ đề Vocabulary IELTS</strong>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  marginTop: '8px',
                }}
              >
                {CURRICULUM_CATALOGUE.vocabTopics.map((t) => (
                  <span key={t} className="badge badge-neutral">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="notice-box">
              <strong>Pronunciation Curriculum</strong>
              <ul
                style={{
                  paddingLeft: '16px',
                  marginTop: '6px',
                  fontSize: '13px',
                }}
              >
                {CURRICULUM_CATALOGUE.pronunciationTopics.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="grid-3">
          <div>
            <label className="field-label">Tìm kiếm bài học</label>
            <input
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nhập tên bài hoặc module..."
            />
          </div>
          <div>
            <label className="field-label">Lọc theo trình độ</label>
            <select
              className="select"
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value as 'ALL' | CefrLevel)
              }
            >
              <option value="ALL">Tất cả trình độ</option>
              <option value="A1">A1 (Cơ bản nhất)</option>
              <option value="A2">A2 (Sơ cấp)</option>
              <option value="B1">B1 (Trung cấp)</option>
            </select>
          </div>
          <div>
            <label className="field-label">Lọc theo phân mảng</label>
            <select
              className="select"
              value={catFilter}
              onChange={(e) =>
                setCatFilter(e.target.value as 'ALL' | FoundationCategory)
              }
            >
              <option value="ALL">Tất cả (Grammar, Pronun...)</option>
              <option value="grammar">Grammar (Ngữ pháp)</option>
              <option value="pronunciation">Pronunciation (Phát âm)</option>
              <option value="vocabulary">Vocabulary (Từ vựng)</option>
            </select>
          </div>
        </div>
      </div>

      {filteredLessons.length === 0 ? (
        <div className="empty-state">
          Không tìm thấy bài học phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid-2">
          {filteredLessons.map((lesson) => {
            const prog = state.lessonProgress[lesson.id];
            return (
              <div key={lesson.id} className="card" style={{ marginBottom: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <span className="badge">
                    {lesson.level} • {lesson.moduleCode}
                  </span>
                  <span
                    className={`badge ${
                      prog?.status === 'mastered'
                        ? 'badge-success'
                        : prog?.status === 'needs_review'
                        ? 'badge-danger'
                        : 'badge-neutral'
                    }`}
                  >
                    {prog?.status === 'mastered'
                      ? 'Mastered'
                      : prog?.status === 'needs_review'
                      ? 'Cần ôn lại'
                      : prog?.status === 'in_progress'
                      ? 'Đang học'
                      : 'Chưa học'}
                  </span>
                </div>
                <h3
                  style={{
                    fontSize: '16.5px',
                    fontWeight: 700,
                    marginBottom: '6px',
                  }}
                >
                  {lesson.title}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: 'var(--text-secondary)',
                    marginBottom: '14px',
                  }}
                >
                  {lesson.overview}
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => onSelectLesson(lesson.id)}
                >
                  Mở bài học (15 phần)
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
