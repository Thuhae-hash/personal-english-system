const AUDIO_DB_NAME = 'PersonalEnglishAudioDB';
const AUDIO_DB_VERSION = 1;
const AUDIO_STORE = 'speakingBlobs';

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('Trình duyệt không hỗ trợ IndexedDB để lưu tệp âm thanh.'));
      return;
    }
    const req = window.indexedDB.open(AUDIO_DB_NAME, AUDIO_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Không thể mở kho lưu trữ âm thanh cục bộ.'));
  });
}

export async function saveSpeakingAudioBlob(audioId: string, blob: Blob): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    const store = tx.objectStore(AUDIO_STORE);
    const req = store.put(blob, audioId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Không thể lưu bản thu âm.'));
  });
}

export async function loadSpeakingAudioBlob(audioId: string): Promise<Blob | null> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readonly');
    const store = tx.objectStore(AUDIO_STORE);
    const req = store.get(audioId);
    req.onsuccess = () => resolve((req.result as Blob | undefined) || null);
    req.onerror = () => reject(req.error || new Error('Không thể đọc bản thu âm.'));
  });
}

export async function clearAllSpeakingAudioBlobs(): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    const store = tx.objectStore(AUDIO_STORE);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Không thể xóa kho âm thanh cục bộ.'));
  });
}