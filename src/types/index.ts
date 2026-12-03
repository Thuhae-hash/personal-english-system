export const CURRENT_SCHEMA_VERSION = 1;

export type NavRouteId =
  | 'dashboard'
  | 'learning-path'
  | 'daily-plan'
  | 'english-foundation'
  | 'ielts-learning'
  | 'vocabulary-notebook'
  | 'grammar-notebook'
  | 'reading'
  | 'listening'
  | 'writing'
  | 'speaking'
  | 'practice-library'
  | 'mock-tests'
  | 'error-bank'
  | 'review-center'
  | 'progress-analytics'
  | 'study-planner'
  | 'study-history'
  | 'settings';

export type ImplementationLabel =
  | 'Implemented'
  | 'Partially Implemented'
  | 'Pending Configuration'
  | 'Not Supported Under Free Tier';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type IeltsExamType = 'Academic' | 'General Training';
export type AccentPreference = 'en-GB' | 'en-US';
export type ExplanationLanguage = 'vi' | 'en' | 'bilingual';
export type DetailLevel = 'concise' | 'detailed' | 'step-by-step';
export type StudyIntensity = 'light' | 'balanced' | 'intensive';

export interface UserProfile {
  displayName: string;
  currentLevel: CefrLevel;
  targetOverallBand: number;
  skillTargets: {
    reading: number;
    listening: number;
    writing: number;
    speaking: number;
  };
  examType: IeltsExamType;
  dailyStudyMinutes: number;
  studyDaysPerWeek: number;
  targetExamDate: string;
  preferredAccent: AccentPreference;
  explanationLanguage: ExplanationLanguage;
  theoryDetailLevel: DetailLevel;
  studyIntensity: StudyIntensity;
  priorities: string[];
  weaknesses: string[];
  lastVisitedRoute: NavRouteId;
  lastLessonId?: string;
  createdAt: string;
  updatedAt: string;
}

export type LessonStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'needs_review'
  | 'mastered';

export type FoundationCategory = 'grammar' | 'vocabulary' | 'pronunciation';

export interface LessonExample {
  en: string;
  vi: string;
  structureNote: string;
}

export interface CommonMistakeItem {
  wrong: string;
  right: string;
  explanationVi: string;
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
  linkedGrammarRule?: string;
}

export interface FoundationLesson {
  id: string;
  stageId: number;
  moduleCode: string;
  moduleTitle: string;
  category: FoundationCategory;
  level: CefrLevel;
  title: string;
  estimatedMinutes: number;
  overview: string;
  objectives: string[];
  prerequisites: string[];
  theoryExplanation: string[];
  formulas: string[];
  whenAndHow: string[];
  examples: LessonExample[];
  ieltsApplications: string[];
  commonMistakes: CommonMistakeItem[];
  comparisons: { title: string; detailVi: string }[];
  guidedPractice: PracticeQuestion[];
  independentPractice: PracticeQuestion[];
  answerSummaryNote: string;
  summary: string[];
  reviewQuestions: string[];
  keyGrammarNote?: {
    topic: string;
    formula: string;
    usage: string;
    example: string;
    commonMistake: string;
    ieltsApplication: string;
  };
  keyVocabList?: {
    word: string;
    ipa: string;
    partOfSpeech: string;
    meaningVi: string;
    definitionEn: string;
    example: string;
    collocations: string[];
    synonyms: string[];
    topic: string;
  }[];
}

export interface LearningStage {
  id: number;
  title: string;
  cefrRange: string;
  targetBandRange: string;
  description: string;
  topics: string[];
}

export interface LessonProgressRecord {
  lessonId: string;
  status: LessonStatus;
  guidedScorePct: number | null;
  independentScorePct: number | null;
  timeSpentMinutes: number;
  markedForReview: boolean;
  lastStudiedAt: string;
}

export type VocabMasteryStatus = 'new' | 'learning' | 'review' | 'familiar' | 'mastered';

export interface VocabReviewRecord {
  reviewedAt: string;
  mode: 'flashcard' | 'meaning' | 'word_completion' | 'collocation' | 'sentence';
  correct: boolean;
}

export interface VocabItem {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaningVi: string;
  definitionEn: string;
  exampleSentence: string;
  learnerSentence?: string;
  collocations: string[];
  synonyms: string[];
  antonyms: string[];
  wordFamily: string[];
  paraphrases: string[];
  topic: string;
  difficulty: CefrLevel;
  originalSource: {
    skill: string;
    title: string;
    paragraph?: string;
    sentence?: string;
    dateAdded: string;
  };
  status: VocabMasteryStatus;
  intervalDays: number;
  nextReviewAt: string;
  reviewHistory: VocabReviewRecord[];
}

export interface GrammarNoteItem {
  id: string;
  topic: string;
  formula: string;
  usage: string;
  example: string;
  commonMistakes: string;
  ieltsApplication: string;
  sourceSkill: string;
  relatedErrorIds: string[];
  reviewStatus: 'new' | 'reviewing' | 'mastered';
  createdAt: string;
  updatedAt: string;
}

export type TaskCategory = 'core_learning' | 'skill_practice' | 'review_retention' | 'assessment';
export type TaskPriority = 'high' | 'medium' | 'normal';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'rescheduled' | 'skipped';

export interface DailyTask {
  id: string;
  title: string;
  category: TaskCategory;
  relatedSkill: 'foundation' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'writing' | 'speaking';
  estimatedMinutes: number;
  actualMinutes: number;
  priority: TaskPriority;
  reasonRecommended: string;
  targetRoute: NavRouteId;
  targetLessonId?: string;
  status: TaskStatus;
  skipReason?: string;
}

export interface DailyPlanRecord {
  dateKey: string;
  availableMinutes: number;
  tasks: DailyTask[];
  generatedAt: string;
  updatedAt: string;
}

export interface ErrorBankItem {
  id: string;
  originalResponse: string;
  correctAnswer: string;
  explanation: string;
  evidence: string;
  errorType: string;
  relatedSkill: string;
  ieltsCriterion?: string;
  relatedLessonId?: string;
  dateFound: string;
  repetitionCount: number;
  reviewStatus: 'new' | 'repeated' | 'under_review' | 'corrected' | 'mastered';
  lastReviewAt?: string;
  nextReviewAt: string;
}

export interface AssessmentRecord {
  id: string;
  skill: 'reading' | 'listening' | 'writing' | 'speaking';
  mode: 'integrated_ai' | 'external_gemini' | 'objective_test';
  estimatedBand: number | null;
  confidence: 'high' | 'medium' | 'low';
  limitations: string;
  createdAt: string;
  summary: string;
}

export interface AttemptRecord {
  id: string;
  skill: 'reading' | 'listening' | 'writing' | 'speaking';
  title: string;
  createdAt: string;
  content: string;
  scoreLabel: string;
  mode?: 'guided' | 'timed' | 'untimed' | 'mock_test';
  durationSeconds?: number;
  scorePct?: number;
  wordCount?: number;
  audioId?: string;
  transcript?: string;
  parentAttemptId?: string;
  detailsJson?: string;
}

export interface AppDatabaseState {
  schemaVersion: number;
  profile: UserProfile;
  lessonProgress: Record<string, LessonProgressRecord>;
  vocabulary: VocabItem[];
  grammarNotebook: GrammarNoteItem[];
  dailyPlans: Record<string, DailyPlanRecord>;
  errorBank: ErrorBankItem[];
  attempts: AttemptRecord[];
  assessments: AssessmentRecord[];
  lastBackupAt?: string;
}

/* ========================
   PHASE 3: IELTS CONTENT TYPES
======================== */

export type ReadingQuestionType =
  | 'tfng'
  | 'ynng'
  | 'mcq'
  | 'matching_headings'
  | 'sentence_completion'
  | 'short_answer';

export interface ReadingQuestionItem {
  id: string;
  type: ReadingQuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  paragraphNumber: number;
  evidenceQuote: string;
  questionKeywords: string;
  passageParaphrase: string;
  explanationVi: string;
  distractorAnalysisVi: string;
  relatedLessonId?: string;
}

export interface ReadingPassageItem {
  id: string;
  title: string;
  examType: IeltsExamType;
  level: CefrLevel;
  topic: string;
  recommendedMinutes: number;
  sourceLabel: string;
  paragraphs: string[];
  questions: ReadingQuestionItem[];
}

export type ListeningQuestionType =
  | 'form_completion'
  | 'mcq'
  | 'matching'
  | 'note_completion'
  | 'short_answer';

export interface ListeningQuestionItem {
  id: string;
  type: ListeningQuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  evidenceLineIndex: number;
  signalWords: string;
  paraphraseNote: string;
  distractorNote: string;
  explanationVi: string;
  wrongOptionsReasonVi: string;
}

export interface ListeningPracticeItem {
  id: string;
  section: 1 | 2 | 3 | 4;
  title: string;
  level: CefrLevel;
  topic: string;
  sourceLabel: string;
  contextIntroVi: string;
  transcriptLines: { speaker: string; text: string }[];
  questions: ListeningQuestionItem[];
}

export interface WritingPromptItem {
  id: string;
  task: 'Task 1' | 'Task 2';
  examType: IeltsExamType;
  category: string;
  level: CefrLevel;
  title: string;
  promptText: string;
  dataSummary?: string;
  targetWords: number;
  recommendedMinutes: number;
  sourceLabel: string;
  planningChecklistVi: string[];
  usefulStructures: string[];
  sampleOutlineVi: string[];
}

export interface SpeakingTopicItem {
  id: string;
  part: 'Part 1' | 'Part 2' | 'Part 3';
  level: CefrLevel;
  topic: string;
  title: string;
  prepSeconds: number;
  speakSeconds: number;
  questions: string[];
  cueCardBullets?: string[];
  usefulPhrases: string[];
  strategyTipVi: string;
}