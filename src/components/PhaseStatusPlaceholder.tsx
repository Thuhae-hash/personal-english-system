import React from 'react';
import type { AppDatabaseState, ImplementationLabel, NavRouteId } from '../types';

interface PhaseStatusPlaceholderProps {
  title: string;
  phaseLabel: string;
  status: ImplementationLabel;
  description: string;
  plannedFeatures: string[];
  state: AppDatabaseState;
  onNavigate: (route: NavRouteId) => void;
}

export const PhaseStatusPlaceholder: React.FC<PhaseStatusPlaceholderProps> = ({
  title,
  phaseLabel,
  status,
  description,
  plannedFeatures,
  state,
  onNavigate,
}) => {
  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <div
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                marginBottom: '8px',
              }}
            >
              <span className="badge badge-warning">{status}</span>
              <span className="badge badge-neutral">{phaseLabel}</span>
            </div>
            <h1 className="page-title">{title}</h1>
            <p className="page-subtitle">{description}</p>
          </div>
        </div>

        <div className="notice-box info" style={{ marginBottom: '18px' }}>
          <strong>Nguyên tắc minh bạch (Project Rules):</strong> Phân hệ này
          thuộc lộ trình <strong>{phaseLabel}</strong> và chưa hiển thị bài
          luyện giả lập hoặc điểm số giả tạo trong Phase 1. Bạn có thể xem chi
          tiết cấu trúc sẽ được xây dựng bên dưới hoặc quay lại học các mô-đun
          đã hoàn thiện của Phase 1.
        </div>

        <h3 className="section-heading" style={{ marginBottom: '10px' }}>
          Các năng lực sẽ kích hoạt ở {phaseLabel}:
        </h3>
        <ul
          style={{
            paddingLeft: '20px',
            color: 'var(--text)',
            marginBottom: '20px',
          }}
        >
          {plannedFeatures.map((item, idx) => (
            <li key={idx} style={{ marginBottom: '6px' }}>
              {item}
            </li>
          ))}
        </ul>

        {(state.errorBank.length > 0 || state.attempts.length > 0) && (
          <div className="notice-box success" style={{ marginBottom: '18px' }}>
            <strong>
              Dữ liệu thực tế đã được bảo toàn sẵn cho phân hệ này:
            </strong>{' '}
            {state.errorBank.length} bản ghi Error Bank, {state.attempts.length}{' '}
            bản ghi lịch sử bài làm (sẵn sàng hiển thị đầy đủ ở Phase 3–4).
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            onClick={() => onNavigate('english-foundation')}
          >
            Học English Foundation ngay
          </button>
          <button className="btn" onClick={() => onNavigate('daily-plan')}>
            Xem Kế hoạch hôm nay
          </button>
          <button
            className="btn"
            onClick={() => onNavigate('vocabulary-notebook')}
          >
            Mở Vocabulary Notebook
          </button>
        </div>
      </div>
    </div>
  );
};
