import React, { useMemo, useState } from 'react';
import type { CefrLevel, NavRouteId } from '../types';
import {
  LISTENING_PRACTICES,
  READING_PASSAGES,
  SPEAKING_TOPICS,
  WRITING_PROMPTS
} from '../content/ieltsContent';

interface PracticeLibraryPageProps {
  onOpenPracticeItem: (route: NavRouteId, itemId: string) => void;
}

export const PracticeLibraryPage: React.FC<PracticeLibraryPageProps> = ({ onOpenPracticeItem }) => {
  const [skillFilter, setSkillFilter] = useState<'ALL' | 'reading' | 'listening' | 'writing' | 'speaking'>('ALL');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [search, setSearch] = useState('');

  const catalog = useMemo(() => {
    const items = [
      ...READING_PASSAGES.map(r => ({
        id: r.id,
        skill: 'reading' as const,
        title: r.title,
        level: r.level,
        tag: `${r.examType} • ${r.questions.length} câu hỏi`,
        source: r.sourceLabel
      })),
      ...LISTENING_PRACTICES.map(l => ({
        id: l.id,
        skill: 'listening' as const,
        title: l.title,
        level: l.level,
        tag: `Section ${l.section} • ${l.questions.length} câu hỏi`,
        source: l.sourceLabel
      })),
      ...WRITING_PROMPTS.map(w => ({
        id: w.id,
        skill: 'writing' as const,
        title: w.title,
        level: w.level,
        tag: `${w.examType} • ${w.task} (${w.category})`,
        source: w.sourceLabel
      })),
      ...SPEAKING_TOPICS.map(s => ({
        id: s.id,
        skill: 'speaking' as const,
        title: s.title,
        level: s.level,
        tag: `${s.part} • ${s.topic}`,
        source: 'AI-Compiled Speaking Topic'
      }))
    ];

    return items.filter(it => {
      const okSkill = skillFilter === 'ALL' || it.skill === skillFilter;
      const okLevel = levelFilter === 'ALL' || it.level === levelFilter;
      const q = search.trim().toLowerCase();
      const okSearch = !q || it.title.toLowerCase().includes(q) || it.tag.toLowerCase().includes(q);
      return okSkill && okLevel && okSearch;
    });
  }, [skillFilter, levelFilter, search]);

  return (
    <div>
      <div className="card">
        <h1 className="page-title">Practice Library (Thư viện bài luyện tập IELTS)</h1>
        <p className="page-subtitle">
          Tất cả học liệu do hệ thống biên soạn đều gắn nhãn nguồn gốc minh bạch, không giả mạo đề thi chính thức.
        </p>

        <div className="grid-3" style={{ marginTop: '14px' }}>
          <div>
            <label className="field-label">Lọc theo kỹ năng</label>
            <select
              className="select"
              value={skillFilter}
              onChange={e => setSkillFilter(e.target.value as typeof skillFilter)}
            >
              <option value="ALL">Tất cả 4 kỹ năng</option>
              <option value="reading">Reading</option>
              <option value="listening">Listening</option>
              <option value="writing">Writing</option>
              <option value="speaking">Speaking</option>
            </select>
          </div>
          <div>
            <label className="field-label">Lọc theo trình độ</label>
            <select
              className="select"
              value={levelFilter}
              onChange={e => setLevelFilter(e.target.value as 'ALL' | CefrLevel)}
            >
              <option value="ALL">Tất cả trình độ</option>
              <option value="A2">A2 (Cơ bản)</option>
              <option value="B1">B1 (Trung cấp)</option>
              <option value="B2">B2 (Khá)</option>
            </select>
          </div>
          <div>
            <label className="field-label">Tìm bài luyện</label>
            <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Nhập chủ đề, dạng bài..." />
          </div>
        </div>
      </div>

      {catalog.length === 0 ? (
        <div className="empty-state">Không tìm thấy bài luyện nào khớp bộ lọc.</div>
      ) : (
        <div className="grid-2">
          {catalog.map(item => (
            <div key={item.id} className="card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="badge">{item.skill.toUpperCase()}</span>
                <span className="badge badge-neutral">{item.level}</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>{item.title}</h3>
              <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                {item.tag} • {item.source}
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onOpenPracticeItem(item.skill, item.id)}
              >
                Mở luyện tập ngay
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};