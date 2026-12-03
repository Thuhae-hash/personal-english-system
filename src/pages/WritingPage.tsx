import React, { useEffect, useState } from 'react';
import { Clock, Copy, Save, RotateCcw } from 'lucide-react';
import type { AppDatabaseState, AttemptRecord } from '../types';
import { WRITING_PROMPTS } from '../content/ieltsContent';

interface WritingPageProps {
  state: AppDatabaseState;
  initialPromptId?: string;
  onSaveAttempt: (attempt: AttemptRecord) => void;
}

export const WritingPage: React.FC<WritingPageProps> = ({ state, initialPromptId, onSaveAttempt }) => {
  const [promptId, setPromptId] = useState(initialPromptId || WRITING_PROMPTS[0].id);
  const [examFilter, setExamFilter] = useState<'ALL' | 'Academic' | 'General Training'>('ALL');
  const [planningNotes, setPlanningNotes] = useState('');
  const [essayText, setEssayText] = useState('');
  const [parentAttemptId, setParentAttemptId] = useState<string | undefined>(undefined);
  const [compareAttempt, setCompareAttempt] = useState<AttemptRecord | null>(null);
  const [showOutline, setShowOutline] = useState(false);

  const [timedMode, setTimedMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(WRITING_PROMPTS[0].recommendedMinutes * 60);
  const [statusMsg, setStatusMsg] = useState('');

  const visiblePrompts = WRITING_PROMPTS.filter(p => examFilter === 'ALL' || p.examType === examFilter);
  const prompt = WRITING_PROMPTS.find(p => p.id === promptId) || visiblePrompts[0] || WRITING_PROMPTS[0];

  useEffect(() => {
    if (initialPromptId) setPromptId(initialPromptId);
  }, [initialPromptId]);

  useEffect(() => {
    setSecondsLeft(prompt.recommendedMinutes * 60);
    setTimedMode(false);
    setParentAttemptId(undefined);
    setCompareAttempt(null);
    setStatusMsg('');
    try {
      const draft = localStorage.getItem(`pels_writing_draft_${prompt.id}`);
      if (draft) {
        const parsed = JSON.parse(draft);
        setEssayText(parsed.essayText || '');
        setPlanningNotes(parsed.planningNotes || '');
      } else {
        setEssayText('');
        setPlanningNotes('');
      }
    } catch {
      setEssayText('');
      setPlanningNotes('');
    }
  }, [prompt.id, prompt.recommendedMinutes]);

  useEffect(() => {
    if (!timedMode) return;
    const id = window.setInterval(() => {
      setSecondsLeft(s => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timedMode]);

  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;
  const writingHistory = state.attempts.filter(a => a.skill === 'writing');

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        `pels_writing_draft_${prompt.id}`,
        JSON.stringify({ essayText, planningNotes, savedAt: new Date().toISOString() })
      );
      setStatusMsg('Đã lưu bản nháp cục bộ (không ghi đè lịch sử các bài đã nộp).');
    } catch {
      setStatusMsg('Không thể lưu bản nháp.');
    }
  };

  const handleSubmitAttempt = () => {
    if (wordCount < 20) {
      setStatusMsg('Bài viết còn quá ngắn (ít nhất 20 từ) trước khi nộp.');
      return;
    }
    const now = new Date().toISOString();
    const spent = prompt.recommendedMinutes * 60 - secondsLeft;
    onSaveAttempt({
      id: `att_wrt_${Date.now()}`,
      skill: 'writing',
      title: `${prompt.title}${parentAttemptId ? ' (Bản sửa lại)' : ''}`,
      mode: timedMode ? 'timed' : 'untimed',
      createdAt: now,
      durationSeconds: Math.max(10, spent),
      wordCount,
      scoreLabel: `${wordCount} từ (${prompt.task} • Chờ đánh giá AI Phase 4)`,
      content: essayText,
      parentAttemptId,
      detailsJson: JSON.stringify({ promptId: prompt.id, planningNotes })
    });
    setStatusMsg('Đã nộp & lưu thành một bản ghi mới độc lập trong Study History (bài cũ được giữ nguyên 100%).');
    setParentAttemptId(undefined);
  };

  const handleCopyExternalPrompt = () => {
    const text = `Bạn là giám khảo IELTS chuyên nghiệp. Người học trình độ hiện tại ${state.profile.currentLevel}, mục tiêu Band ${state.profile.targetOverallBand.toFixed(1)}, giải thích bằng tiếng Việt.\nHãy đánh giá bài ${prompt.task} (${prompt.examType}) dưới đây theo đúng 4 tiêu chí chính thức (kèm bằng chứng câu gốc, phân biệt lỗi Incorrect vs Unnatural vs Style Suggestion, không thay thế máy móc câu đơn đúng bằng từ khó).\n\nĐề bài: ${prompt.promptText}\n${prompt.dataSummary ? `Dữ liệu: ${prompt.dataSummary}\n` : ''}\nBài viết của tôi (${wordCount} từ):\n${essayText}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setStatusMsg('Đã copy đề bài + bài viết + cấu trúc chấm 4 tiêu chí. Bạn có thể dán vào Gemini để nhận phản hồi!');
      });
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span className="badge">{prompt.task}</span>
              <span className="badge badge-neutral">{prompt.examType}</span>
              <span className="badge badge-neutral">{prompt.category}</span>
            </div>
            <h1 className="page-title">IELTS Writing Studio</h1>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={examFilter}
              onChange={e => setExamFilter(e.target.value as 'ALL' | 'Academic' | 'General Training')}
            >
              <option value="ALL">Academic & General</option>
              <option value="Academic">Academic</option>
              <option value="General Training">General Training</option>
            </select>
            <select
              className="select"
              style={{ width: 'auto', maxWidth: '300px' }}
              value={prompt.id}
              onChange={e => setPromptId(e.target.value)}
            >
              {visiblePrompts.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
            <button className="btn btn-sm" onClick={() => setTimedMode(t => !t)}>
              <Clock size={14} /> {timedMode ? `Đang đếm: ${mins}:${secs}` : `Bật giờ (${prompt.recommendedMinutes}p)`}
            </button>
          </div>
        </div>
      </div>

      {statusMsg && <div className="notice-box info" style={{ marginBottom: '16px' }}>{statusMsg}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Prompt, Planning, Structures & History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="card" style={{ marginBottom: 0 }}>
            <h2 className="section-heading" style={{ marginBottom: '8px' }}>Đề bài ({prompt.title})</h2>
            <p style={{ fontSize: '15px', lineHeight: 1.7 }}>{prompt.promptText}</p>
            {prompt.dataSummary && (
              <div className="notice-box info" style={{ marginTop: '10px', fontSize: '13.5px' }}>
                {prompt.dataSummary}
              </div>
            )}
            <div style={{ marginTop: '12px' }}>
              <button className="btn btn-sm" onClick={() => setShowOutline(v => !v)}>
                {showOutline ? 'Ẩn gợi ý cấu trúc & dàn ý' : 'Xem hướng dẫn lập dàn ý & mẫu câu'}
              </button>
            </div>
            {showOutline && (
              <div className="notice-box" style={{ marginTop: '12px', fontSize: '13.5px' }}>
                <strong>Checklist lập kế hoạch:</strong>
                <ul style={{ paddingLeft: '18px', margin: '6px 0 10px' }}>
                  {prompt.planningChecklistVi.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
                <strong>Dàn ý tham khảo:</strong>
                <ul style={{ paddingLeft: '18px', margin: '6px 0 10px' }}>
                  {prompt.sampleOutlineVi.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
                <strong>Cấu trúc hữu ích:</strong>
                <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
                  {prompt.usefulStructures.map((s, i) => <li key={i}><em>{s}</em></li>)}
                </ul>
              </div>
            )}
          </div>

          <div className="card" style={{ marginBottom: 0 }}>
            <h3 className="section-heading" style={{ marginBottom: '8px' }}>Bước 1: Ghi chú lập dàn ý (Planning Notes)</h3>
            <textarea
              className="textarea"
              rows={4}
              value={planningNotes}
              onChange={e => setPlanningNotes(e.target.value)}
              placeholder="Ghi ý chính cho Introduction, Body 1, Body 2, Conclusion trước khi viết..."
            />
          </div>

          <div className="card" style={{ marginBottom: 0 }}>
            <h3 className="section-heading" style={{ marginBottom: '8px' }}>Lịch sử bài đã nộp ({writingHistory.length} bản ghi)</h3>
            {writingHistory.length === 0 ? (
              <div className="empty-state">Chưa có bài Writing nào được nộp.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                {writingHistory.map(att => (
                  <div key={att.id} style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', fontSize: '13px' }}>
                    <div style={{ fontWeight: 700 }}>{att.title}</div>
                    <div style={{ color: 'var(--text-secondary)', marginBottom: '6px' }}>
                      {new Date(att.createdAt).toLocaleString('vi-VN')} • {att.scoreLabel}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          setEssayText(att.content);
                          setParentAttemptId(att.id);
                          setCompareAttempt(att);
                          setStatusMsg('Đã mở bản cũ để viết lại (Rewrite). Khi nộp sẽ tạo bản ghi mới, không xóa bản cũ!');
                        }}
                      >
                        <RotateCcw size={13} /> Viết lại từ bản này
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Editor & Comparison */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: '10px' }}>
            <div>
              <h2 className="section-heading">Bước 2: Soạn thảo bài viết {parentAttemptId ? '(Chế độ Rewrite)' : ''}</h2>
              <p className="page-subtitle">
                Số từ: <strong>{wordCount}</strong> / mục tiêu {prompt.targetWords}+ từ
              </p>
            </div>
            <span className={`badge ${wordCount >= prompt.targetWords ? 'badge-success' : 'badge-warning'}`}>
              {wordCount >= prompt.targetWords ? 'Đạt độ dài' : `Còn thiếu ${Math.max(0, prompt.targetWords - wordCount)} từ`}
            </span>
          </div>

          <textarea
            className="textarea"
            rows={15}
            value={essayText}
            onChange={e => setEssayText(e.target.value)}
            placeholder="Bắt đầu viết bài tiếng Anh của bạn tại đây..."
            style={{ lineHeight: 1.75 }}
          />

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px' }}>
            <button className="btn" onClick={handleSaveDraft}>
              <Save size={15} /> Lưu nháp
            </button>
            <button className="btn btn-primary" onClick={handleSubmitAttempt}>
              Nộp bài (Lưu lịch sử mới)
            </button>
            <button className="btn btn-success" onClick={handleCopyExternalPrompt} disabled={!essayText.trim()}>
              <Copy size={15} /> Copy Prompt gửi Gemini chấm điểm
            </button>
          </div>

          <div className="notice-box info" style={{ marginTop: '14px', fontSize: '13px' }}>
            <strong>Phase 4 sắp tới:</strong> Tích hợp chấm trực tiếp 4 tiêu chí IELTS (Task 2 trọng số x2 Task 1), phản hồi từng câu và nhập kết quả JSON từ Gemini bên ngoài ngay tại trang này.
          </div>

          {compareAttempt && (
            <div className="notice-box" style={{ marginTop: '14px' }}>
              <strong>So sánh với bản gốc ({new Date(compareAttempt.createdAt).toLocaleString('vi-VN')}):</strong>
              <div style={{ fontSize: '13.5px', whiteSpace: 'pre-wrap', marginTop: '6px', color: 'var(--text-secondary)' }}>
                {compareAttempt.content}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};