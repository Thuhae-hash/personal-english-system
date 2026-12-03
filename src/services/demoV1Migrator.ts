import type { AppDatabaseState, ErrorBankItem, VocabItem } from '../types';

interface DemoV1Backup {
  profile?: {
    targetBand?: number;
    dailyMinutes?: number;
  };
  customVocab?: Array<{
    id?: string;
    word: string;
    ipa?: string;
    band?: string;
    topic?: string;
    meaning: string;
    example?: string;
    collocation?: string;
    paraphrase?: string;
  }>;
  errorBank?: Array<{
    id?: string;
    module?: string;
    question?: string;
    yourAnswer?: string;
    correctAnswer?: string;
    explanation?: string;
    date?: string;
  }>;
  essays?: Array<{
    id?: string;
    title?: string;
    text?: string;
    words?: number;
    date?: string;
  }>;
}

export function isDemoV1Backup(raw: unknown): raw is DemoV1Backup {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return 'srs' in obj || 'customVocab' in obj || 'completedGrammar' in obj;
}

export function migrateDemoV1IntoState(
  rawBackup: DemoV1Backup,
  currentState: AppDatabaseState
): { nextState: AppDatabaseState; summary: string } {
  const now = new Date().toISOString();
  const existingWords = new Set(
    currentState.vocabulary.map((v) => v.word.toLowerCase())
  );
  const importedVocab: VocabItem[] = [];

  (rawBackup.customVocab || []).forEach((cv, idx) => {
    if (!cv.word || existingWords.has(cv.word.toLowerCase())) return;
    importedVocab.push({
      id: cv.id || `v1_mig_${Date.now()}_${idx}`,
      word: cv.word,
      ipa: cv.ipa || '',
      partOfSpeech: 'unknown',
      meaningVi: cv.meaning || '',
      definitionEn: '',
      exampleSentence: cv.example || '',
      collocations: cv.collocation
        ? cv.collocation
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      synonyms: [],
      antonyms: [],
      wordFamily: [],
      paraphrases: cv.paraphrase
        ? cv.paraphrase
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      topic: cv.topic || 'Imported from Demo v1',
      difficulty: 'A2',
      originalSource: {
        skill: 'Demo v1',
        title: 'Dữ liệu nhập từ bản Demo v1',
        dateAdded: now.slice(0, 10),
      },
      status: 'learning',
      intervalDays: 1,
      nextReviewAt: now,
      reviewHistory: [],
    });
  });

  const importedErrors: ErrorBankItem[] = (rawBackup.errorBank || []).map(
    (err, idx) => ({
      id: err.id || `err_v1_${Date.now()}_${idx}`,
      originalResponse: err.yourAnswer || '',
      correctAnswer: err.correctAnswer || '',
      explanation: err.explanation || '',
      evidence: err.question || '',
      errorType: 'Imported Error',
      relatedSkill: err.module || 'General',
      dateFound: now,
      repetitionCount: 1,
      reviewStatus: 'new',
      nextReviewAt: now,
    })
  );

  const importedAttempts = (rawBackup.essays || []).map((es, idx) => ({
    id: es.id || `attempt_v1_${Date.now()}_${idx}`,
    skill: 'writing' as const,
    title: es.title || 'Bài viết từ Demo v1',
    createdAt: now,
    content: es.text || '',
    scoreLabel: `${es.words || 0} từ (Nhập từ Demo v1)`,
  }));

  const nextState: AppDatabaseState = {
    ...currentState,
    profile: {
      ...currentState.profile,
      targetOverallBand:
        rawBackup.profile?.targetBand || currentState.profile.targetOverallBand,
      dailyStudyMinutes:
        rawBackup.profile?.dailyMinutes ||
        currentState.profile.dailyStudyMinutes,
      updatedAt: now,
    },
    vocabulary: [...importedVocab, ...currentState.vocabulary],
    errorBank: [...importedErrors, ...currentState.errorBank],
    attempts: [...importedAttempts, ...currentState.attempts],
  };

  const summary = `Đã nhập thành công ${importedVocab.length} từ vựng, ${importedErrors.length} lỗi sai và ${importedAttempts.length} bài viết từ Demo v1.`;
  return { nextState, summary };
}
