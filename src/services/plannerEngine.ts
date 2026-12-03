import type {
  AccentPreference,
  AppDatabaseState,
  DailyPlanRecord,
  DailyTask,
} from '../types';
import { FOUNDATION_LESSONS } from '../content/foundationCurriculum';

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function speakEnglish(
  text: string,
  accent: AccentPreference = 'en-GB',
  rate = 0.95
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang.startsWith(accent)) ||
    voices.find((v) => v.lang.startsWith('en'));
  if (preferred) utterance.voice = preferred;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function generateDailyPlanForToday(
  state: AppDatabaseState
): DailyPlanRecord {
  const dateKey = getTodayDateKey();
  const available = state.profile.dailyStudyMinutes || 120;
  const now = new Date().toISOString();

  const dueVocabCount = state.vocabulary.filter(
    (v) => new Date(v.nextReviewAt).getTime() <= Date.now()
  ).length;
  const dueErrorCount = state.errorBank.filter(
    (e) => e.reviewStatus !== 'mastered'
  ).length;

  // Find next incomplete foundation lesson
  const nextLesson =
    FOUNDATION_LESSONS.find((l) => {
      const p = state.lessonProgress[l.id];
      return (
        !p ||
        p.status === 'needs_review' ||
        p.status === 'in_progress' ||
        p.status === 'not_started'
      );
    }) || FOUNDATION_LESSONS[0];

  const tasks: DailyTask[] = [];
  let remaining = available;

  // 1. Overdue review items (Vocabulary retention priority)
  const vocabDuration = Math.min(
    20,
    Math.max(10, Math.round(available * 0.15))
  );
  tasks.push({
    id: `task_vocab_${Date.now()}`,
    title:
      dueVocabCount > 0
        ? `Ôn tập ${dueVocabCount} từ vựng đến hạn (Active Recall)`
        : 'Học & ôn 5 từ vựng cốt lõi trong Vocabulary Notebook',
    category: 'review_retention',
    relatedSkill: 'vocabulary',
    estimatedMinutes: vocabDuration,
    actualMinutes: 0,
    priority: 'high',
    reasonRecommended:
      dueVocabCount > 0
        ? `Ưu tiên số 1: Bạn đang có ${dueVocabCount} từ đến hạn ôn theo lịch lặp lại ngắt quãng và mục tiêu cải thiện ghi nhớ từ vựng.`
        : 'Duy trì trí nhớ từ vựng hằng ngày theo hồ sơ học tập (Vocabulary retention).',
    targetRoute: 'vocabulary-notebook',
    status: 'pending',
  });
  remaining -= vocabDuration;

  // 2. Serious or repeated errors (if any exist)
  if (dueErrorCount > 0 && remaining >= 15) {
    const errDur = Math.min(20, Math.round(available * 0.15));
    tasks.push({
      id: `task_err_${Date.now() + 1}`,
      title: `Xem lại ${dueErrorCount} lỗi đang lưu trong Error Bank`,
      category: 'review_retention',
      relatedSkill: 'grammar',
      estimatedMinutes: errDur,
      actualMinutes: 0,
      priority: 'high',
      reasonRecommended: `Ưu tiên số 2: Bạn có ${dueErrorCount} lỗi cần rà soát để tránh lặp lại ở các bài tiếp theo.`,
      targetRoute: 'error-bank',
      status: 'pending',
    });
    remaining -= errDur;
  }

  // 3. Foundation / Grammar or Pronunciation lesson blocking IELTS
  if (remaining >= 20) {
    const lessonDur = Math.min(35, Math.max(20, Math.round(available * 0.25)));
    tasks.push({
      id: `task_found_${Date.now() + 2}`,
      title: `Học bài nền tảng: ${nextLesson.title}`,
      category: 'core_learning',
      relatedSkill:
        nextLesson.category === 'pronunciation' ? 'foundation' : 'grammar',
      estimatedMinutes: lessonDur,
      actualMinutes: 0,
      priority: 'high',
      reasonRecommended: `Ưu tiên nền tảng ${state.profile.currentLevel}: Nắm chắc lý thuyết 15 phần & làm bài kiểm tra đạt ≥80% để vững gốc trước khi nâng Band.`,
      targetRoute: 'english-foundation',
      targetLessonId: nextLesson.id,
      status: 'pending',
    });
    remaining -= lessonDur;
  }

  // 4. Weakest skill focus (Pronunciation/Listening foundation for A1-A2)
  const pronLesson = FOUNDATION_LESSONS.find(
    (l) => l.category === 'pronunciation'
  );
  if (remaining >= 15 && pronLesson && pronLesson.id !== nextLesson.id) {
    const pronDur = Math.min(25, Math.max(15, Math.round(available * 0.2)));
    tasks.push({
      id: `task_listen_found_${Date.now() + 3}`,
      title: `Nền tảng Nghe & Phát âm: ${pronLesson.title}`,
      category: 'core_learning',
      relatedSkill: 'listening',
      estimatedMinutes: pronDur,
      actualMinutes: 0,
      priority: 'medium',
      reasonRecommended:
        'Ưu tiên cải thiện điểm yếu Nghe hiểu: Luyện âm cuối & trọng âm giúp tai nhận diện từ chính xác hơn.',
      targetRoute: 'english-foundation',
      targetLessonId: pronLesson.id,
      status: 'pending',
    });
    remaining -= pronDur;
  }

  // 5. Grammar Notebook Consolidation (uses remaining time balanced)
  if (remaining >= 10) {
    tasks.push({
      id: `task_gram_note_${Date.now() + 4}`,
      title: 'Tổng hợp mẫu câu & ôn lại Grammar Notebook',
      category: 'review_retention',
      relatedSkill: 'grammar',
      estimatedMinutes: remaining,
      actualMinutes: 0,
      priority: 'normal',
      reasonRecommended:
        'Cân bằng thời lượng trong ngày: Tự đặt 2–3 câu áp dụng cấu trúc vừa học để chuyển kiến thức thụ động sang chủ động.',
      targetRoute: 'grammar-notebook',
      status: 'pending',
    });
  }

  return {
    dateKey,
    availableMinutes: available,
    tasks,
    generatedAt: now,
    updatedAt: now,
  };
}
