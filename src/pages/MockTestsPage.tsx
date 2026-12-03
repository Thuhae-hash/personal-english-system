import React from 'react';
import type { AppDatabaseState, NavRouteId } from '../types';
import {
  LISTENING_PRACTICES,
  READING_PASSAGES,
  SPEAKING_TOPICS,
  WRITING_PROMPTS
} from '../content/ieltsContent';

interface MockTestsPageProps {
  state: AppDatabaseState;
  onOpenPracticeItem: (route: NavRouteId, itemId?: string) => void;
}

export const MockTestsPage: React.FC<MockTestsPageProps> = ({ state, onOpenPracticeItem }) => {
  const recentAttempts = state.attempts.slice(0, 6);

  const fullMockSteps: Array<{
    step: number;
    skill: NavRouteId;
    title: string;
    itemId: string;
    duration: string;
    note: string;
  }> = [
    {
      step: 1,
      skill: 'listening',
      title: `Listening: ${LISTENING_PRACTICES[0].title}`,
      itemId: LISTENING_PRACTICES[0].id,
      duration: '10 phút (Chế độ thi ẩn Transcript)',
      note: 'Làm 1 lượt không tua lại để kiểm tra khả năng bắt từ.'
    },
    {
      step: 2,
      skill: 'reading',
      title: `Reading: ${READING_PASSAGES[0].title}`,
      itemId: READING_PASSAGES[0].id,
      duration: `${READING_PASSAGES[0].recommendedMinutes} phút (Bật đồng hồ đếm ngược)`,
      note: 'Áp dụng Skimming & Scanning.'
    },
    {
      step: 3,
      skill: 'writing',
      title: `Writing: ${WRITING_PROMPTS[3].title}`,
      itemId: WRITING_PROMPTS[3].id,
      duration: `${WRITING_PROMPTS[3].recommendedMinutes} phút`,
      note: 'Viết đủ 250+ từ và nộp để lưu vào Study History.'
    },
    {
      step: 4,
      skill: 'speaking',
      title: `Speaking: ${SPEAKING_TOPICS[1].title}`,
      itemId: SPEAKING_TOPICS[1].id,
      duration: '3 phút (1p chuẩn bị + 2p nói)',
      note: 'Thu âm trực tiếp và lưu bản ghi.'
    }
  ];

  return (
    <div>
      <div className="card">
        <h1 className="page-title">Mock Tests & Timed Practice</h1>
        <p className="page-subtitle">
          Thực hành kiểm tra từng kỹ năng đơn lẻ (Single Skill Test) hoặc chuỗi 4 kỹ năng liên hoàn (Full Practice Flow). Điểm số được ghi nhận vào Study History để theo dõi xu hướng tiến bộ.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '12px' }}>Lộ trình thi thử 4 kỹ năng tuần tự</h2>
          {fullMockSteps.map(s => (
            <div
              key={s.step}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '12px',
                marginBottom: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '14.5px' }}>Bước {s.step}: {s.title}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{s.duration} — {s.note}</div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => onOpenPracticeItem(s.skill, s.itemId)}>
                Vào thi
              </button>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="section-heading">Kết quả luyện tập gần nhất</h2>
            <button className="btn btn-sm" onClick={() => onOpenPracticeItem('study-history')}>
              Xem toàn bộ Study History
            </button>
          </div>
          {recentAttempts.length === 0 ? (
            <div className="empty-state">Bạn chưa hoàn thành bài kiểm tra nào. Hãy chọn một kỹ năng bên trái để bắt đầu!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recentAttempts.map(att => (
                <div key={att.id} style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>[{att.skill.toUpperCase()}] {att.title}</strong>
                    <span className="badge badge-neutral">{att.scoreLabel}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {new Date(att.createdAt).toLocaleString('vi-VN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};