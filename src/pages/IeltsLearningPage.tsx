import React, { useState } from 'react';
import type { NavRouteId } from '../types';
import { IELTS_STRATEGY_GUIDES } from '../content/ieltsContent';

interface IeltsLearningPageProps {
  onNavigate: (route: NavRouteId) => void;
}

export const IeltsLearningPage: React.FC<IeltsLearningPageProps> = ({ onNavigate }) => {
  const [skillFilter, setSkillFilter] = useState<string>('ALL');

  const guides = IELTS_STRATEGY_GUIDES.filter(
    g => skillFilter === 'ALL' || g.skill === skillFilter
  );

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">IELTS Learning (Chiến thuật & Kiến thức làm bài)</h1>
            <p className="page-subtitle">
              Nắm vững phương pháp làm bài, cách nhận diện paraphrase và các bẫy phổ biến trước khi bước vào luyện đề thực tế.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['ALL', 'Reading', 'Listening', 'Writing', 'Speaking'].map(sk => (
              <button
                key={sk}
                className={`btn btn-sm ${skillFilter === sk ? 'btn-primary' : ''}`}
                onClick={() => setSkillFilter(sk)}
              >
                {sk === 'ALL' ? 'Tất cả' : sk}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2">
        {guides.map(guide => (
          <div key={guide.id} className="card" style={{ marginBottom: 0 }}>
            <div className="card-header" style={{ marginBottom: '10px' }}>
              <span className="badge">{guide.skill}</span>
              <button className="btn btn-primary btn-sm" onClick={() => onNavigate(guide.targetRoute)}>
                Thực hành {guide.skill} ngay
              </button>
            </div>
            <h2 className="section-heading" style={{ marginBottom: '8px' }}>{guide.title}</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>{guide.overviewVi}</p>

            <div className="notice-box info" style={{ marginBottom: '12px' }}>
              <strong>Chiến thuật cốt lõi:</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '6px', fontSize: '13.5px' }}>
                {guide.coreStrategiesVi.map((s, i) => (
                  <li key={i} style={{ marginBottom: '4px' }}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="notice-box warning">
              <strong>Bẫy thường gặp cần tránh:</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '6px', fontSize: '13.5px' }}>
                {guide.commonTrapsVi.map((t, i) => (
                  <li key={i} style={{ marginBottom: '4px' }}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};