import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { AppDatabaseState, GrammarNoteItem } from '../types';

interface GrammarNotebookPageProps {
  state: AppDatabaseState;
  onAddNote: (note: GrammarNoteItem) => void;
  onUpdateNote: (note: GrammarNoteItem) => void;
}

export const GrammarNotebookPage: React.FC<GrammarNotebookPageProps> = ({
  state,
  onAddNote,
  onUpdateNote,
}) => {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [topic, setTopic] = useState('');
  const [formula, setFormula] = useState('');
  const [usage, setUsage] = useState('');
  const [example, setExample] = useState('');
  const [commonMistakes, setCommonMistakes] = useState('');
  const [ieltsApp, setIeltsApp] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !formula.trim()) return;
    const now = new Date().toISOString();
    onAddNote({
      id: `gn_${Date.now()}`,
      topic: topic.trim(),
      formula: formula.trim(),
      usage: usage.trim(),
      example: example.trim(),
      commonMistakes: commonMistakes.trim(),
      ieltsApplication: ieltsApp.trim(),
      sourceSkill: 'Manual Entry',
      relatedErrorIds: [],
      reviewStatus: 'new',
      createdAt: now,
      updatedAt: now,
    });
    setTopic('');
    setFormula('');
    setUsage('');
    setExample('');
    setCommonMistakes('');
    setIeltsApp('');
    setShowForm(false);
  };

  const filtered = state.grammarNotebook.filter(
    (n) =>
      !search.trim() ||
      n.topic.toLowerCase().includes(search.toLowerCase()) ||
      n.formula.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">
              Grammar Notebook (Sổ tay cấu trúc ngữ pháp)
            </h1>
            <p className="page-subtitle">
              Lưu trực tiếp các công thức từ English Foundation hoặc thêm ghi
              chú ngữ pháp cá nhân.
            </p>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowForm((v) => !v)}
          >
            <Plus size={15} /> Thêm cấu trúc mới
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="notice-box info"
            style={{ marginBottom: '16px' }}
          >
            <div className="grid-2">
              <div>
                <label className="field-label">Chủ điểm ngữ pháp *</label>
                <input
                  className="input"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="VD: Although vs Despite"
                />
              </div>
              <div>
                <label className="field-label">Công thức *</label>
                <input
                  className="input"
                  required
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                  placeholder="Although + S + V | Despite + N/V-ing"
                />
              </div>
              <div>
                <label className="field-label">Cách dùng</label>
                <input
                  className="input"
                  value={usage}
                  onChange={(e) => setUsage(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Ví dụ</label>
                <input
                  className="input"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Lỗi hay gặp</label>
                <input
                  className="input"
                  value={commonMistakes}
                  onChange={(e) => setCommonMistakes(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Ứng dụng IELTS</label>
                <input
                  className="input"
                  value={ieltsApp}
                  onChange={(e) => setIeltsApp(e.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              style={{ marginTop: '12px' }}
            >
              Lưu cấu trúc
            </button>
          </form>
        )}

        <input
          className="input"
          style={{ maxWidth: '340px' }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên chủ điểm hoặc công thức..."
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          Chưa có cấu trúc nào trong Grammar Notebook. Bạn có thể mở 1 bài trong{' '}
          <strong>English Foundation</strong> và bấm{' '}
          <em>"Lưu vào Grammar Notebook"</em>!
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((n) => (
            <div key={n.id} className="card" style={{ marginBottom: 0 }}>
              <div className="card-header" style={{ marginBottom: '10px' }}>
                <div>
                  <h3 style={{ fontSize: '16.5px', fontWeight: 700 }}>
                    {n.topic}
                  </h3>
                  <div
                    style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
                  >
                    Nguồn: {n.sourceSkill}
                  </div>
                </div>
                <select
                  className="select"
                  style={{
                    width: 'auto',
                    padding: '4px 8px',
                    fontSize: '12.5px',
                  }}
                  value={n.reviewStatus}
                  onChange={(e) =>
                    onUpdateNote({
                      ...n,
                      reviewStatus: e.target
                        .value as GrammarNoteItem['reviewStatus'],
                      updatedAt: new Date().toISOString(),
                    })
                  }
                >
                  <option value="new">Mới lưu</option>
                  <option value="reviewing">Đang ôn</option>
                  <option value="mastered">Đã vững</option>
                </select>
              </div>
              <div
                className="notice-box info"
                style={{ marginBottom: '10px', fontWeight: 600 }}
              >
                {n.formula}
              </div>
              <div
                style={{
                  fontSize: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {n.usage && (
                  <div>
                    <strong>Cách dùng:</strong> {n.usage}
                  </div>
                )}
                {n.example && (
                  <div>
                    <strong>Ví dụ:</strong> <em>{n.example}</em>
                  </div>
                )}
                {n.commonMistakes && (
                  <div>
                    <strong>Lỗi cần tránh:</strong> {n.commonMistakes}
                  </div>
                )}
                {n.ieltsApplication && (
                  <div>
                    <strong>Ứng dụng IELTS:</strong> {n.ieltsApplication}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
