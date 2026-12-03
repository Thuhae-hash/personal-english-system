import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import type {
  AppDatabaseState,
  AssessmentRecord,
  AttemptRecord,
  DailyPlanRecord,
  ErrorBankItem,
  GrammarNoteItem,
  LessonProgressRecord,
  UserProfile,
  VocabItem,
} from '../types';
import { CURRENT_SCHEMA_VERSION } from '../types';
import { getFirebaseServices } from './firebaseClient';

export type SyncStatus =
  | 'unconfigured'
  | 'signed_out'
  | 'syncing'
  | 'synced'
  | 'offline_pending'
  | 'error';

const PENDING_SYNC_KEY = 'pels_pending_sync_uid';

export function markPendingSync(uid: string | null): void {
  try {
    if (uid) localStorage.setItem(PENDING_SYNC_KEY, uid);
    else localStorage.removeItem(PENDING_SYNC_KEY);
  } catch {
    // Ignore storage error
  }
}

export function hasPendingSync(uid: string): boolean {
  try {
    return localStorage.getItem(PENDING_SYNC_KEY) === uid;
  } catch {
    return false;
  }
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    });
    return out as T;
  }
  return value;
}

async function commitBatches(
  db: Firestore,
  operations: Array<{
    ref: ReturnType<typeof doc>;
    data: Record<string, unknown>;
  }>
): Promise<void> {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    const slice = operations.slice(i, i + CHUNK_SIZE);
    slice.forEach((op) =>
      batch.set(op.ref, stripUndefined(op.data), { merge: true })
    );
    await batch.commit();
  }
}

function mergeByTimestamp<T>(
  localItems: T[],
  remoteItems: T[],
  getId: (item: T) => string,
  getTime: (item: T) => number
): T[] {
  const map = new Map<string, T>();
  localItems.forEach((item) => map.set(getId(item), item));
  remoteItems.forEach((remote) => {
    const id = getId(remote);
    const existing = map.get(id);
    if (!existing || getTime(remote) > getTime(existing)) {
      map.set(id, remote);
    }
  });
  return Array.from(map.values());
}

function mergeAppendOnly<T>(
  localItems: T[],
  remoteItems: T[],
  getId: (item: T) => string
): T[] {
  const map = new Map<string, T>();
  remoteItems.forEach((item) => map.set(getId(item), item));
  localItems.forEach((item) => {
    const id = getId(item);
    if (!map.has(id)) map.set(id, item);
  });
  return Array.from(map.values());
}

export async function pullAndMergeFromFirestore(
  uid: string,
  localState: AppDatabaseState
): Promise<AppDatabaseState> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase chưa được cấu hình.');
  const { db } = services;

  // 1. Đọc Profile
  const profileRef = doc(db, 'users', uid, 'profile', 'main');
  const profileSnap = await getDoc(profileRef);
  let mergedProfile: UserProfile = localState.profile;
  if (profileSnap.exists()) {
    const remoteProfile = profileSnap.data() as UserProfile;
    const localTime = new Date(localState.profile.updatedAt || 0).getTime();
    const remoteTime = new Date(remoteProfile.updatedAt || 0).getTime();
    if (remoteTime > localTime) {
      mergedProfile = { ...localState.profile, ...remoteProfile };
    }
  }

  // 2. Đọc các subcollections
  const [progSnap, vocabSnap, gramSnap, planSnap, errSnap, attSnap, assSnap] =
    await Promise.all([
      getDocs(collection(db, 'users', uid, 'lessonProgress')),
      getDocs(collection(db, 'users', uid, 'vocabulary')),
      getDocs(collection(db, 'users', uid, 'grammarNotes')),
      getDocs(collection(db, 'users', uid, 'dailyPlans')),
      getDocs(collection(db, 'users', uid, 'errorBank')),
      getDocs(collection(db, 'users', uid, 'attempts')),
      getDocs(collection(db, 'users', uid, 'assessments')),
    ]);

  // Merge Lesson Progress
  const mergedProgress: Record<string, LessonProgressRecord> = {
    ...localState.lessonProgress,
  };
  progSnap.forEach((d) => {
    const remote = d.data() as LessonProgressRecord;
    const local = mergedProgress[d.id];
    if (
      !local ||
      new Date(remote.lastStudiedAt).getTime() >
        new Date(local.lastStudiedAt).getTime()
    ) {
      mergedProgress[d.id] = remote;
    }
  });

  // Merge Vocabulary (giữ lịch sử ôn nhiều hơn / mới hơn)
  const remoteVocab = vocabSnap.docs.map((d) => d.data() as VocabItem);
  const mergedVocab = mergeByTimestamp(
    localState.vocabulary,
    remoteVocab,
    (v) => v.id,
    (v) => {
      const lastHist = v.reviewHistory[v.reviewHistory.length - 1]?.reviewedAt;
      return lastHist
        ? new Date(lastHist).getTime()
        : new Date(v.originalSource.dateAdded || 0).getTime();
    }
  );

  // Merge Grammar Notes
  const remoteGrammar = gramSnap.docs.map((d) => d.data() as GrammarNoteItem);
  const mergedGrammar = mergeByTimestamp(
    localState.grammarNotebook,
    remoteGrammar,
    (g) => g.id,
    (g) => new Date(g.updatedAt || g.createdAt).getTime()
  );

  // Merge Daily Plans
  const mergedPlans: Record<string, DailyPlanRecord> = {
    ...localState.dailyPlans,
  };
  planSnap.forEach((d) => {
    const remote = d.data() as DailyPlanRecord;
    const local = mergedPlans[d.id];
    if (
      !local ||
      new Date(remote.updatedAt).getTime() > new Date(local.updatedAt).getTime()
    ) {
      mergedPlans[d.id] = remote;
    }
  });

  // Merge Error Bank (không xóa lỗi chỉ vì 1 lần đúng)
  const remoteErrors = errSnap.docs.map((d) => d.data() as ErrorBankItem);
  const mergedErrors = mergeByTimestamp(
    localState.errorBank,
    remoteErrors,
    (e) => e.id,
    (e) => new Date(e.lastReviewAt || e.dateFound).getTime()
  );

  // Append-only cho Attempts & Assessments
  const mergedAttempts = mergeAppendOnly(
    localState.attempts,
    attSnap.docs.map((d) => d.data() as AttemptRecord),
    (a) => a.id
  );
  const mergedAssessments = mergeAppendOnly(
    localState.assessments,
    assSnap.docs.map((d) => d.data() as AssessmentRecord),
    (a) => a.id
  );

  const mergedState: AppDatabaseState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: mergedProfile,
    lessonProgress: mergedProgress,
    vocabulary: mergedVocab,
    grammarNotebook: mergedGrammar,
    dailyPlans: mergedPlans,
    errorBank: mergedErrors,
    attempts: mergedAttempts,
    assessments: mergedAssessments,
    lastBackupAt: localState.lastBackupAt,
  };

  // Đẩy phần còn thiếu lên Firestore để hai bên đồng nhất
  await pushDiffToFirestore(uid, null, mergedState);
  markPendingSync(null);
  return mergedState;
}

export async function pushDiffToFirestore(
  uid: string,
  prevState: AppDatabaseState | null,
  nextState: AppDatabaseState
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase chưa được cấu hình.');
  const { db } = services;

  const ops: Array<{
    ref: ReturnType<typeof doc>;
    data: Record<string, unknown>;
  }> = [];

  // Profile
  if (
    !prevState ||
    JSON.stringify(prevState.profile) !== JSON.stringify(nextState.profile)
  ) {
    ops.push({
      ref: doc(db, 'users', uid, 'profile', 'main'),
      data: { ...nextState.profile, schemaVersion: CURRENT_SCHEMA_VERSION },
    });
  }

  // Lesson Progress
  Object.entries(nextState.lessonProgress).forEach(([lessonId, rec]) => {
    if (
      !prevState ||
      JSON.stringify(prevState.lessonProgress[lessonId]) !== JSON.stringify(rec)
    ) {
      ops.push({
        ref: doc(db, 'users', uid, 'lessonProgress', lessonId),
        data: rec as unknown as Record<string, unknown>,
      });
    }
  });

  // Vocabulary
  const prevVocabMap = new Map(
    (prevState?.vocabulary || []).map((v) => [v.id, v])
  );
  nextState.vocabulary.forEach((v) => {
    const prev = prevVocabMap.get(v.id);
    if (!prev || JSON.stringify(prev) !== JSON.stringify(v)) {
      ops.push({
        ref: doc(db, 'users', uid, 'vocabulary', v.id),
        data: v as unknown as Record<string, unknown>,
      });
    }
  });

  // Grammar Notebook
  const prevGramMap = new Map(
    (prevState?.grammarNotebook || []).map((g) => [g.id, g])
  );
  nextState.grammarNotebook.forEach((g) => {
    const prev = prevGramMap.get(g.id);
    if (!prev || JSON.stringify(prev) !== JSON.stringify(g)) {
      ops.push({
        ref: doc(db, 'users', uid, 'grammarNotes', g.id),
        data: g as unknown as Record<string, unknown>,
      });
    }
  });

  // Daily Plans
  Object.entries(nextState.dailyPlans).forEach(([dateKey, plan]) => {
    if (
      !prevState ||
      JSON.stringify(prevState.dailyPlans[dateKey]) !== JSON.stringify(plan)
    ) {
      ops.push({
        ref: doc(db, 'users', uid, 'dailyPlans', dateKey),
        data: plan as unknown as Record<string, unknown>,
      });
    }
  });

  // Error Bank
  const prevErrMap = new Map(
    (prevState?.errorBank || []).map((e) => [e.id, e])
  );
  nextState.errorBank.forEach((e) => {
    const prev = prevErrMap.get(e.id);
    if (!prev || JSON.stringify(prev) !== JSON.stringify(e)) {
      ops.push({
        ref: doc(db, 'users', uid, 'errorBank', e.id),
        data: e as unknown as Record<string, unknown>,
      });
    }
  });

  // Attempts & Assessments (chỉ tạo mới, không update đè bản cũ theo firestore.rules)
  const prevAttIds = new Set((prevState?.attempts || []).map((a) => a.id));
  nextState.attempts.forEach((a) => {
    if (!prevAttIds.has(a.id)) {
      ops.push({
        ref: doc(db, 'users', uid, 'attempts', a.id),
        data: a as unknown as Record<string, unknown>,
      });
    }
  });

  const prevAssIds = new Set((prevState?.assessments || []).map((a) => a.id));
  nextState.assessments.forEach((a) => {
    if (!prevAssIds.has(a.id)) {
      ops.push({
        ref: doc(db, 'users', uid, 'assessments', a.id),
        data: a as unknown as Record<string, unknown>,
      });
    }
  });

  if (ops.length > 0) {
    await commitBatches(db, ops);
  }
}

export async function deleteAllUserFirestoreData(uid: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  const { db } = services;
  const subcollections = [
    'profile',
    'lessonProgress',
    'vocabulary',
    'grammarNotes',
    'dailyPlans',
    'errorBank',
    'attempts',
    'assessments',
  ];
  const batch = writeBatch(db);
  for (const sub of subcollections) {
    const snap = await getDocs(collection(db, 'users', uid, sub));
    snap.forEach((d) => batch.delete(d.ref));
  }
  await batch.commit();
}
