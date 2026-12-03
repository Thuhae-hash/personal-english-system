import React, { useEffect, useState } from 'react';
import type { AppDatabaseState, AttemptRecord } from '../types';
import { loadSpeakingAudioBlob } from '../services/audioStorageService';

interface StudyHistoryPageProps {
  state: AppDatabaseState;
}

export const StudyHistoryPage: React.FC<StudyHistoryPageProps> = ({ state }) => {
  const [skillFilter, setSkillFilter] = useState<'ALL' | AttemptRecord['skill']>('ALL');
  const [selectedId, setSelectedId] = useState<string>(state.attempts[0]?.id || '');
  const [compareId, setCompareId] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [audioNotice, setAudioNotice] = useState<string>('');

  const filtered = state.attempts.filter(a => skillFilter === 'ALL' || a.skill === skillFilter);
  const selected = state.attempts.find(a => a.id === selectedId) || filtered[0];
  const compared = state.attempts.find(a => a.id === compareId) || null;

  useEffect(() => {
    setAudioUrl('');
    setAudioNotice('');
    if (selected?.skill === 'speaking' && selected.audioId) {
      loadSpeakingAudioBlob(selected.audioId)
        .then(blob => {
          if (blob) {
            setAudioUrl(URL.createObjectURL(blob));
          } else {
            setAudioNotice('Không tìm thấy file âm thanh trên thiết bị này (do file thu âm chỉ lưu cục bộ trong IndexedDB của máy đã thu).');
          }
        })
        .catch(() => setAudioNotice('Không thể đọc file thu âm cục bộ.'));
    }
  }, [selected?.id, selected?.skill, selected?.audioId]);

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">Study History (Lịch sử luyện tập & So sánh tiến bộ)</h1>
            <p className="page-subtitle">
              Mọi lần nộp bài đều được lưu độc lập không ghi đè. Chọn bất kỳ bài nào để xem lại hoặc so sánh 2 lần làm.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {(['ALL', 'reading', 'listening', 'writing', 'speaking'] as const).map(sk => (
              <button
                key={sk}
                className={`btn btn-sm ${skillFilter === sk ? 'btn-primary' : ''}`}
                onClick={() => setSkillFilter(sk)}
              >
                {sk === 'ALL' ? 'Tất cả' : sk.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">Chưa có bản ghi nào trong Study History cho bộ lọc hiện tại.</div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h2 className="section-heading" style={{ marginBottom: '10px' }}>Danh sách ({filtered.length} lần làm bài)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '540px', overflowY: 'auto' }}>
              {filtered.map(att => (
                <div
                  key={att.id}
                  onClick={() => setSelectedId(att.id)}
                  style={{
                    padding: '10px 12px',
                    border: selected?.id === att.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    background: selected?.id === att.id ? 'var(--primary-light)' : 'var(--surface)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span className="badge">{att.skill.toUpperCase()}</span>
                    <span className="badge badge-neutral">{att.scoreLabel}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '14px', marginTop: '4px' }}>{att.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {new Date(att.createdAt).toLocaleString('vi-VN')}
                    {att.durationSeconds ? ` • ${Math.round(att.durationSeconds)}s` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selected && (
            <div className="card">
              <div className="card-header">
                <div>
                  <span className="badge" style={{ marginBottom: '6px' }}>{selected.skill.toUpperCase()}</span>
                  <h2 className="section-heading">{selected.title}</h2>
                  <p className="page-subtitle">
                    {new Date(selected.createdAt).toLocaleString('vi-VN')} • {selected.scoreLabel}
                  </p>
                </div>
              </div>

              {audioUrl && (
                <div style={{ marginBottom: '12px' }}>
                  <strong style={{ fontSize: '13px' }}>Phát lại bản thu âm từ IndexedDB:</strong>
                  <audio controls src={audioUrl} style={{ width: '100%', marginTop: '6px' }} />
                </div>
              )}
              {audioNotice && <div className="notice-box warning" style={{ marginBottom: '12px', fontSize: '13px' }}>{audioNotice}</div>}

              <div className="notice-box" style={{ whiteSpace: 'pre-wrap', fontSize: '14px', maxHeight: '260px', overflowY: 'auto' }}>
                {selected.content}
              </div>

              {/* Compare with another attempt */}
              <div style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                <label className="field-label">So sánh với một lần làm khác:</label>
                <select className="select" value={compareId} onChange={e => setCompareId(e.target.value)}>
                  <option value="">-- Chọn bản ghi để đối chiếu --</option>
                  {state.attempts
                    .filter(a => a.id !== selected.id)
                    .map(a => (
                      <option key={a.id} value={a.id}>
                        [{a.skill.toUpperCase()}] {a.title} — {a.scoreLabel} ({new Date(a.createdAt).toLocaleDateString('vi-VN')})
                      </option>
                    ))}
                </select>

                {compared && (
                  <div className="notice-box info" style={{ marginTop: '10px', fontSize: '13.5px' }}>
                    <div><strong>Bản đối chiếu:</strong> {compared.title} ({compared.scoreLabel})</div>
                    <div style={{ whiteSpace: 'pre-wrap', marginTop: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                      {compared.content}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};