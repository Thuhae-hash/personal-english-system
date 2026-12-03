import React, { useEffect, useState } from 'react';
import type {
  AccentPreference,
  AppDatabaseState,
  CefrLevel,
  DetailLevel,
  ExplanationLanguage,
  IeltsExamType,
  StudyIntensity,
  UserProfile,
} from '../types';
import type { SyncStatus } from '../services/syncService';
import {
  isAppCheckConfigured,
  isFirebaseConfigured,
} from '../services/firebaseClient';
import {
  loadUiFontPreference,
  saveUiFontPreference,
  validateBackupPayload,
} from '../services/dbService';
import {
  isDemoV1Backup,
  migrateDemoV1IntoState,
} from '../services/demoV1Migrator';

interface SettingsAndDataPageProps {
  state: AppDatabaseState;
  authUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
  } | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncError: string;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  onUpdateProfile: (profile: UserProfile) => void;
  onReplaceState: (nextState: AppDatabaseState) => void;
  onResetAll: (includeCloud: boolean) => void;
}

export const SettingsAndDataPage: React.FC<SettingsAndDataPageProps> = ({
  state,
  authUser,
  syncStatus,
  lastSyncedAt,
  syncError,
  onSignInGoogle,
  onSignOutGoogle,
  onSyncNow,
  onUpdateProfile,
  onReplaceState,
  onResetAll,
}) => {
  const [form, setForm] = useState<UserProfile>(state.profile);
  const [largeText, setLargeText] = useState<boolean>(() =>
    loadUiFontPreference()
  );
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    setForm(state.profile);
  }, [state.profile]);

  const firebaseReady = isFirebaseConfigured();
  const appCheckReady = isAppCheckConfigured();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ ...form, updatedAt: new Date().toISOString() });
    setStatusMsg('Đã lưu cấu hình hồ sơ học tập vào IndexedDB!');
    setErrorMsg('');
  };

  const handleExportJson = () => {
    const payload: AppDatabaseState = {
      ...state,
      lastBackupAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pels-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    onReplaceState(payload);
    setStatusMsg('Đã xuất tệp sao lưu JSON thành công.');
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'standard' | 'v1'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        if (mode === 'v1' || isDemoV1Backup(parsed)) {
          if (
            !window.confirm(
              'Xác nhận nhập dữ liệu từ tệp sao lưu Demo v1 vào hệ thống hiện tại?'
            )
          )
            return;
          const { nextState, summary } = migrateDemoV1IntoState(parsed, state);
          onReplaceState(nextState);
          setForm(nextState.profile);
          setStatusMsg(summary);
          setErrorMsg('');
          return;
        }
        const check = validateBackupPayload(parsed);
        if (!check.valid || !check.state) {
          setErrorMsg(check.reason || 'Tệp sao lưu không hợp lệ.');
          return;
        }
        if (
          !window.confirm(
            'Khôi phục tệp sao lưu này sẽ thay thế trạng thái hiện tại. Bạn chắc chắn muốn tiếp tục?'
          )
        )
          return;
        onReplaceState(check.state);
        setForm(check.state.profile);
        setStatusMsg('Khôi phục toàn bộ dữ liệu học tập thành công!');
        setErrorMsg('');
      } catch {
        setErrorMsg(
          'Không thể đọc tệp JSON. Vui lòng kiểm tra lại định dạng tệp.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div>
      {statusMsg && (
        <div className="notice-box success" style={{ marginBottom: '16px' }}>
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="notice-box danger" style={{ marginBottom: '16px' }}>
          {errorMsg}
        </div>
      )}

      {/* Phase 2: Firebase Cloud & Google Sign-In */}
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">
              Tài khoản Google & Đồng bộ đám mây (Firebase Spark)
            </h1>
            <p className="page-subtitle">
              Đồng bộ dữ liệu học tập giữa máy tính và điện thoại hoàn toàn miễn
              phí. File ghi âm Speaking (nếu có) vẫn được giữ cục bộ tại
              IndexedDB do gói Spark không bao gồm Cloud Storage.
            </p>
          </div>
          <button
            className="btn btn-sm"
            onClick={() => setShowGuide((v) => !v)}
          >
            {showGuide ? 'Ẩn hướng dẫn' : 'Hướng dẫn cấu hình (.env.local)'}
          </button>
        </div>

        <div className="grid-3" style={{ marginBottom: '16px' }}>
          <div className="notice-box">
            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              CẤU HÌNH FIREBASE
            </div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {firebaseReady
                ? '✅ Đã cấu hình (.env.local)'
                : '⏳ Pending Configuration'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              App Check:{' '}
              {appCheckReady ? 'Đã bật reCAPTCHA v3' : 'Tùy chọn chưa bật'}
            </div>
          </div>

          <div className="notice-box">
            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              TRẠNG THÁI ĐĂNG NHẬP
            </div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {authUser
                ? `✅ ${authUser.displayName || authUser.email}`
                : 'Chưa đăng nhập Google'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {authUser
                ? authUser.email
                : 'Auth persistence: browserLocalPersistence'}
            </div>
          </div>

          <div className="notice-box">
            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              ĐỒNG BỘ FIRESTORE
            </div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {syncStatus === 'synced'
                ? '✅ Đã đồng bộ'
                : syncStatus === 'syncing'
                ? '🔄 Đang đồng bộ...'
                : syncStatus === 'offline_pending'
                ? '⏳ Offline (Chờ mạng)'
                : syncStatus === 'error'
                ? '❌ Có lỗi'
                : 'Chưa kích hoạt'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {lastSyncedAt
                ? `Lần cuối: ${new Date(lastSyncedAt).toLocaleString('vi-VN')}`
                : 'Firestore Offline Cache: Đã bật'}
            </div>
          </div>
        </div>

        {syncError && (
          <div className="notice-box danger" style={{ marginBottom: '14px' }}>
            <strong>Chi tiết lỗi đồng bộ:</strong> {syncError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!authUser ? (
            <button
              className="btn btn-primary"
              disabled={!firebaseReady}
              onClick={() => {
                onSignInGoogle().catch((err) =>
                  setErrorMsg(
                    err instanceof Error
                      ? err.message
                      : 'Không thể đăng nhập Google.'
                  )
                );
              }}
            >
              Đăng nhập bằng Google
            </button>
          ) : (
            <>
              <button
                className="btn btn-primary"
                disabled={syncStatus === 'syncing'}
                onClick={() => {
                  onSyncNow()
                    .then(() =>
                      setStatusMsg(
                        'Đã đồng bộ dữ liệu hai chiều với Cloud Firestore!'
                      )
                    )
                    .catch((err) =>
                      setErrorMsg(
                        err instanceof Error ? err.message : 'Lỗi khi đồng bộ.'
                      )
                    );
                }}
              >
                🔄 Đồng bộ ngay
              </button>
              <button
                className="btn"
                onClick={() => {
                  onSignOutGoogle().then(() =>
                    setStatusMsg(
                      'Đã đăng xuất tài khoản Google. Dữ liệu cục bộ vẫn được giữ lại.'
                    )
                  );
                }}
              >
                Đăng xuất
              </button>
            </>
          )}
        </div>

        {showGuide && (
          <div
            className="notice-box info"
            style={{ marginTop: '16px', fontSize: '13.5px' }}
          >
            <strong>Các bước kích hoạt Firebase Spark (0 đồng):</strong>
            <ol style={{ paddingLeft: '18px', marginTop: '6px' }}>
              <li>
                Tạo Project miễn phí tại <em>console.firebase.google.com</em>{' '}
                (gói Spark, không nhập thẻ thanh toán).
              </li>
              <li>
                Vào <strong>Authentication → Sign-in method</strong> bật nhà
                cung cấp <strong>Google</strong>.
              </li>
              <li>
                Vào <strong>Firestore Database → Create database</strong>{' '}
                (Production mode), dán nội dung file{' '}
                <code>firestore.rules</code> vào tab Rules và bấm Publish.
              </li>
              <li>
                Vào{' '}
                <strong>Project Settings → Your apps → Web (&lt;/&gt;)</strong>{' '}
                lấy 6 mã cấu hình điền vào tệp <code>.env.local</code> (theo mẫu{' '}
                <code>.env.example</code>).
              </li>
            </ol>
          </div>
        )}
      </div>

      {/* Learner Profile Form */}
      <form onSubmit={handleSaveProfile} className="card">
        <div className="card-header">
          <div>
            <h2 className="section-heading">
              Cấu hình học tập cá nhân (Settings)
            </h2>
            <p className="page-subtitle">
              Tất cả thông số đều có thể điều chỉnh bất kỳ lúc nào trong quá
              trình học.
            </p>
          </div>
          <button type="submit" className="btn btn-primary">
            Lưu cấu hình
          </button>
        </div>

        <div className="grid-3">
          <div>
            <label className="field-label">Tên hiển thị</label>
            <input
              className="input"
              value={form.displayName}
              onChange={(e) =>
                setForm({ ...form, displayName: e.target.value })
              }
            />
          </div>
          <div>
            <label className="field-label">Trình độ hiện tại</label>
            <select
              className="select"
              value={form.currentLevel}
              onChange={(e) =>
                setForm({ ...form, currentLevel: e.target.value as CefrLevel })
              }
            >
              <option value="A1">A1 (Mất gốc / Mới bắt đầu)</option>
              <option value="A2">A2 (Sơ cấp)</option>
              <option value="B1">B1 (Trung cấp)</option>
              <option value="B2">B2 (Khá)</option>
              <option value="C1">C1 (Nâng cao)</option>
            </select>
          </div>
          <div>
            <label className="field-label">Band IELTS mục tiêu</label>
            <input
              type="number"
              step="0.5"
              min="4.0"
              max="9.0"
              className="input"
              value={form.targetOverallBand}
              onChange={(e) =>
                setForm({ ...form, targetOverallBand: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="field-label">Loại hình IELTS</label>
            <select
              className="select"
              value={form.examType}
              onChange={(e) =>
                setForm({ ...form, examType: e.target.value as IeltsExamType })
              }
            >
              <option value="Academic">Academic</option>
              <option value="General Training">General Training</option>
            </select>
          </div>
          <div>
            <label className="field-label">Thời gian học mỗi ngày (phút)</label>
            <input
              type="number"
              min="15"
              max="360"
              className="input"
              value={form.dailyStudyMinutes}
              onChange={(e) =>
                setForm({ ...form, dailyStudyMinutes: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="field-label">Số ngày học / tuần</label>
            <input
              type="number"
              min="1"
              max="7"
              className="input"
              value={form.studyDaysPerWeek}
              onChange={(e) =>
                setForm({ ...form, studyDaysPerWeek: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="field-label">Ngày dự kiến thi</label>
            <input
              type="date"
              className="input"
              value={form.targetExamDate}
              onChange={(e) =>
                setForm({ ...form, targetExamDate: e.target.value })
              }
            />
          </div>
          <div>
            <label className="field-label">Giọng phát âm ưu tiên</label>
            <select
              className="select"
              value={form.preferredAccent}
              onChange={(e) =>
                setForm({
                  ...form,
                  preferredAccent: e.target.value as AccentPreference,
                })
              }
            >
              <option value="en-GB">British English (Anh - Anh)</option>
              <option value="en-US">American English (Anh - Mỹ)</option>
            </select>
          </div>
          <div>
            <label className="field-label">Ngôn ngữ giải thích</label>
            <select
              className="select"
              value={form.explanationLanguage}
              onChange={(e) =>
                setForm({
                  ...form,
                  explanationLanguage: e.target.value as ExplanationLanguage,
                })
              }
            >
              <option value="vi">Tiếng Việt</option>
              <option value="bilingual">Song ngữ Anh - Việt</option>
              <option value="en">Tiếng Anh</option>
            </select>
          </div>
          <div>
            <label className="field-label">Mức độ chi tiết lý thuyết</label>
            <select
              className="select"
              value={form.theoryDetailLevel}
              onChange={(e) =>
                setForm({
                  ...form,
                  theoryDetailLevel: e.target.value as DetailLevel,
                })
              }
            >
              <option value="step-by-step">Từng bước chậm rãi (A1–A2)</option>
              <option value="detailed">Chi tiết có ví dụ đầy đủ</option>
              <option value="concise">Cô đọng</option>
            </select>
          </div>
          <div>
            <label className="field-label">Cường độ học & ôn tập</label>
            <select
              className="select"
              value={form.studyIntensity}
              onChange={(e) =>
                setForm({
                  ...form,
                  studyIntensity: e.target.value as StudyIntensity,
                })
              }
            >
              <option value="light">Nhẹ nhàng</option>
              <option value="balanced">Cân bằng</option>
              <option value="intensive">Tăng tốc</option>
            </select>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              paddingTop: '24px',
            }}
          >
            <label
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              <input
                type="checkbox"
                checked={largeText}
                onChange={(e) => {
                  setLargeText(e.target.checked);
                  saveUiFontPreference(e.target.checked);
                }}
              />
              <span>Cỡ chữ lớn dễ đọc (17px)</span>
            </label>
          </div>
        </div>
      </form>

      {/* Data Management */}
      <div className="card">
        <h2 className="section-heading" style={{ marginBottom: '8px' }}>
          Quản lý dữ liệu & Sao lưu (IndexedDB)
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '16px' }}>
          Trạng thái hiện tại: <strong>{state.vocabulary.length}</strong> từ
          vựng • <strong>{state.grammarNotebook.length}</strong> ghi chú ngữ
          pháp • <strong>{Object.keys(state.lessonProgress).length}</strong> bài
          học đã ghi nhận • Sao lưu gần nhất:{' '}
          {state.lastBackupAt
            ? new Date(state.lastBackupAt).toLocaleString('vi-VN')
            : 'Chưa từng xuất file'}
        </p>

        <div className="grid-2">
          <div className="notice-box">
            <strong>Xuất & Khôi phục dữ liệu chuẩn</strong>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginTop: '10px',
              }}
            >
              <button
                className="btn btn-primary btn-sm"
                onClick={handleExportJson}
              >
                ⬇️ Xuất file sao lưu (.json)
              </button>
              <div>
                <label className="field-label">
                  ⬆️ Khôi phục từ file sao lưu chuẩn (.json):
                </label>
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => handleFileUpload(e, 'standard')}
                />
              </div>
            </div>
          </div>

          <div className="notice-box info">
            <strong>Chuyển dữ liệu từ bản Demo v1 & Đặt lại</strong>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginTop: '10px',
              }}
            >
              <div>
                <label className="field-label">
                  📥 Nhập dữ liệu từ file sao lưu Demo v1 (.json):
                </label>
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => handleFileUpload(e, 'v1')}
                />
              </div>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (
                    !window.confirm(
                      'CẢNH BÁO: Thao tác này xóa toàn bộ dữ liệu học tập cục bộ. Bạn chắc chắn muốn xóa?'
                    )
                  )
                    return;
                  const includeCloud = authUser
                    ? window.confirm(
                        'Bạn có muốn xóa luôn dữ liệu đồng bộ trên Cloud Firestore của tài khoản Google này không?'
                      )
                    : false;
                  onResetAll(includeCloud);
                  setStatusMsg('Đã đặt lại dữ liệu về mặc định ban đầu.');
                }}
              >
                🗑️ Xóa toàn bộ dữ liệu học tập
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
