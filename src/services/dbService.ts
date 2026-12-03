import { type AppDatabaseState, CURRENT_SCHEMA_VERSION, type UserProfile } from '../types';

const DB_NAME = 'PersonalEnglishLearningDB';
const DB_VERSION = 1;
const STORE_NAME = 'appStateStore';
const STATE_KEY = 'primary_state';
const UI_PREF_KEY = 'pels_ui_prefs';

export function createDefaultProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    displayName: 'Người học cá nhân',
    currentLevel: 'A1',
    targetOverallBand: 7.0,
    skillTargets: {
      reading: 7.0,
      listening: 7.0,
      writing: 6.5,
      speaking: 6.5,
    },
    examType: 'Academic',
    dailyStudyMinutes: 120,
    studyDaysPerWeek: 6,
    targetExamDate: '',
    preferredAccent: 'en-GB',
    explanationLanguage: 'vi',
    theoryDetailLevel: 'detailed',
    studyIntensity: 'balanced',
    priorities: [
      'Xây dựng nền tảng A1–A2',
      'Nghe hiểu & Ghi nhớ từ vựng',
      'Phát triển câu & đoạn văn IELTS',
    ],
    weaknesses: ['Listening comprehension', 'Vocabulary retention'],
    lastVisitedRoute: 'dashboard',
    createdAt: now,
    updatedAt: now,
  };
}

export function createInitialDatabaseState(
  initialVocab: AppDatabaseState['vocabulary'] = []
): AppDatabaseState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: createDefaultProfile(),
    lessonProgress: {},
    vocabulary: initialVocab,
    grammarNotebook: [],
    dailyPlans: {},
    errorBank: [],
    attempts: [],
    assessments: [],
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('Trình duyệt không hỗ trợ IndexedDB.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Không thể mở IndexedDB.'));
  });
}

export async function loadAppState(
  fallbackVocab: AppDatabaseState['vocabulary'] = []
): Promise<AppDatabaseState> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(STATE_KEY);
    req.onsuccess = () => {
      const data = req.result as Partial<AppDatabaseState> | undefined;
      if (!data) {
        resolve(createInitialDatabaseState(fallbackVocab));
        return;
      }
      const defaults = createInitialDatabaseState(fallbackVocab);
      resolve({
        ...defaults,
        ...data,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        profile: { ...defaults.profile, ...(data.profile || {}) },
      });
    };
    req.onerror = () =>
      reject(req.error || new Error('Lỗi đọc dữ liệu từ IndexedDB.'));
  });
}

export async function saveAppState(state: AppDatabaseState): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const payload: AppDatabaseState = {
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      profile: {
        ...state.profile,
        updatedAt: new Date().toISOString(),
      },
    };
    const req = store.put(payload, STATE_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () =>
      reject(req.error || new Error('Lỗi lưu dữ liệu vào IndexedDB.'));
  });
}

export async function clearAllIndexedDbData(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(STATE_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () =>
      reject(req.error || new Error('Không thể xóa dữ liệu IndexedDB.'));
  });
}

export function saveUiFontPreference(largeText: boolean): void {
  try {
    localStorage.setItem(UI_PREF_KEY, JSON.stringify({ largeText }));
    document.body.classList.toggle('font-large', largeText);
  } catch {
    // Ignore localStorage preference failure
  }
}

export function loadUiFontPreference(): boolean {
  try {
    const raw = localStorage.getItem(UI_PREF_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const isLarge = Boolean(parsed?.largeText);
    document.body.classList.toggle('font-large', isLarge);
    return isLarge;
  } catch {
    return false;
  }
}

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  reason?: string;
  state?: AppDatabaseState;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reason: 'Tệp không phải định dạng JSON hợp lệ.' };
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.schemaVersion !== 'number' ||
    !obj.profile ||
    !Array.isArray(obj.vocabulary)
  ) {
    return {
      valid: false,
      reason:
        'Thiếu trường cấu trúc chuẩn (schemaVersion, profile, vocabulary). Nếu đây là file từ Demo v1, hãy dùng nút "Nhập từ Demo v1".',
    };
  }
  const defaults = createInitialDatabaseState();
  const merged: AppDatabaseState = {
    ...defaults,
    ...(obj as Partial<AppDatabaseState>),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: {
      ...defaults.profile,
      ...((obj.profile as Partial<UserProfile>) || {}),
    },
  };
  return { valid: true, state: merged };
}
