import React, { useEffect, useState } from 'react';
import { Highlighter, BookmarkPlus, Clock, Flag } from 'lucide-react';
import type {
  AppDatabaseState,
  AttemptRecord,
  ErrorBankItem,
  NavRouteId,
  VocabItem
} from '../types';
import { READING_PASSAGES } from '../content/ieltsContent';

interface ReadingPageProps {
  state: AppDatabaseState;
  initialPassageId?: string;
  onSaveAttempt: (attempt: AttemptRecord) => void;
  onSaveVocab: (item: VocabItem) => void;
  onLogErrors: (items: ErrorBankItem[]) => void;
  onNavigate: (route: NavRouteId, lessonId?: string) => void;
}

export const ReadingPage: React.FC<ReadingPageProps> = ({
  state,
  initialPassageId,
  onSaveAttempt,
  onSaveVocab,
  onLogErrors,
  onNavigate
}) => {
  const [passageId, setPassageId] = useState(initialPassageId || READING_PASSAGES[0].id);
  const [mode, setMode] = useState<'untimed' | 'timed'>('untimed');
  const [secondsLeft, setSecondsLeft] = useState(READING_PASSAGES[0].recommendedMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [flaggedParas, setFlaggedParas] = useState<number[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);

  // Save vocabulary inline
  const [wordInput, setWordInput] = useState('');
  const [meaningInput, setMeaningInput] = useState('');
  const [paraNumInput, setParaNumInput] = useState('1');
  const [sentenceInput, setSentenceInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const passage = READING_PASSAGES.find(p => p.id === passageId) || READING_PASSAGES[0];

  useEffect(() => {
    if (initialPassageId) setPassageId(initialPassageId);
  }, [initialPassageId]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setFlaggedParas([]);
    setHighlights([]);
    setSecondsLeft(passage.recommendedMinutes * 60);
    setTimerRunning(mode === 'timed');
    setStatusMsg('');
  }, [passage.id, mode, passage.recommendedMinutes]);

  useEffect(() => {
    if (!timerRunning || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, submitted]);

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const isQuestionCorrect = (qId: string): boolean => {
    const q = passage.questions.find(item => item.id === qId);
    if (!q) return false;
    const userVal = (answers[q.id] || '').trim();
    if (!userVal) return false;
    if (q.options && q.options.length > 0) {
      return userVal === q.correctAnswer;
    }
    const accepted = (q.acceptedAnswers || [q.correctAnswer]).map(a => a.toLowerCase());
    return accepted.includes(userVal.toLowerCase());
  };

  const handleCaptureSelection = () => {
    const sel = window.getSelection()?.toString().trim();
    if (!sel) {
      setStatusMsg('Hãy dùng chuột bôi đen một từ hoặc cụm từ trong bài đọc trước.');
      return;
    }
    setHighlights(prev => (prev.includes(sel) ? prev : [...prev, sel]));
    setWordInput(sel);
    setStatusMsg(`Đã đánh dấu & điền "${sel}" vào khung lưu từ vựng bên dưới.`);
  };

  const toggleFlagParagraph = (num: number) => {
    setFlaggedParas(prev => (prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]));
  };

  const handleSubmitReading = () => {
    setSubmitted(true);
    setTimerRunning(false);

    let correctCount = 0;
    const wrongErrors: ErrorBankItem[] = [];
    const now = new Date().toISOString();

    passage.questions.forEach(q => {
      const ok = isQuestionCorrect(q.id);
      if (ok) {
        correctCount++;
      } else {
        wrongErrors.push({
          id: `err_read_${q.id}_${Date.now()}`,
          originalResponse: answers[q.id] || '(Chưa trả lời)',
          correctAnswer: q.correctAnswer,
          explanation: q.explanationVi,
          evidence: `Đoạn [${q.paragraphNumber}]: "${q.evidenceQuote}"`,
          errorType: `Reading (${q.type.toUpperCase()})`,
          relatedSkill: 'Reading',
          relatedLessonId: q.relatedLessonId,
          dateFound: now,
          repetitionCount: 1,
          reviewStatus: 'new',
          nextReviewAt: now
        });
      }
    });

    const pct = Math.round((correctCount / passage.questions.length) * 100);
    const spent = passage.recommendedMinutes * 60 - secondsLeft;

    onSaveAttempt({
      id: `att_read_${Date.now()}`,
      skill: 'reading',
      title: `${passage.title} (${passage.examType})`,
      mode,
      createdAt: now,
      durationSeconds: Math.max(10, spent),
      scorePct: pct,
      scoreLabel: `${correctCount}/${passage.questions.length} (${pct}%)`,
      content: JSON.stringify(answers)
    });

    if (wrongErrors.length > 0) {
      onLogErrors(wrongErrors);
    }
    setStatusMsg(`Đã chấm bài: ${correctCount}/${passage.questions.length} câu đúng (${pct}%). Kết quả đã lưu vào Study History!`);
  };

  const handleSaveWordInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wordInput.trim() || !meaningInput.trim()) return;
    const now = new Date().toISOString();
    const newItem: VocabItem = {
      id: `voc_read_${Date.now()}`,
      word: wordInput.trim(),
      ipa: '',
      partOfSpeech: 'phrase',
      meaningVi: meaningInput.trim(),
      definitionEn: '',
      exampleSentence: sentenceInput.trim() || passage.paragraphs[Number(paraNumInput) - 1] || '',
      collocations: [],
      synonyms: [],
      antonyms: [],
      wordFamily: [],
      paraphrases: [],
      topic: passage.topic,
      difficulty: passage.level,
      originalSource: {
        skill: 'Reading',
        title: passage.title,
        paragraph: `Đoạn ${paraNumInput}`,
        sentence: sentenceInput.trim(),
        dateAdded: now.slice(0, 10)
      },
      status: 'new',
      intervalDays: 0,
      nextReviewAt: now,
      reviewHistory: []
    };
    onSaveVocab(newItem);
    setStatusMsg(`Đã lưu "${wordInput.trim()}" kèm ngữ cảnh (Bài: ${passage.title}, Đoạn ${paraNumInput}) vào Vocabulary Notebook!`);
    setWordInput('');
    setMeaningInput('');
    setSentenceInput('');
  };

  const renderParagraphWithHighlights = (text: string) => {
    if (highlights.length === 0) return text;
    let parts: (string | React.ReactNode)[] = [text];
    highlights.forEach((hl, hi) => {
      const nextParts: (string | React.ReactNode)[] = [];
      parts.forEach((part, pi) => {
        if (typeof part !== 'string') {
          nextParts.push(part);
          return;
        }
        const idx = part.toLowerCase().indexOf(hl.toLowerCase());
        if (idx === -1) {
          nextParts.push(part);
        } else {
          nextParts.push(part.slice(0, idx));
          nextParts.push(
            <mark key={`${hi}-${pi}`} style={{ backgroundColor: '#FEF08A', padding: '0 3px', borderRadius: '3px' }}>
              {part.slice(idx, idx + hl.length)}
            </mark>
          );
          nextParts.push(part.slice(idx + hl.length));
        }
      });
      parts = nextParts;
    });
    return parts;
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span className="badge">{passage.examType}</span>
              <span className="badge badge-neutral">{passage.level}</span>
              <span className="badge badge-neutral">{passage.sourceLabel}</span>
            </div>
            <h1 className="page-title">IELTS Reading Practice</h1>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="select"
              style={{ width: 'auto', maxWidth: '280px' }}
              value={passage.id}
              onChange={e => setPassageId(e.target.value)}
            >
              {READING_PASSAGES.map(p => (
                <option key={p.id} value={p.id}>
                  [{p.examType} • {p.level}] {p.title}
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={mode}
              onChange={e => setMode(e.target.value as 'untimed' | 'timed')}
            >
              <option value="untimed">Chế độ học (Không giới hạn giờ)</option>
              <option value="timed">Chế độ thi tính giờ ({passage.recommendedMinutes} phút)</option>
            </select>
            {mode === 'timed' && (
              <span className="badge badge-warning">
                <Clock size={13} /> {formatTime(secondsLeft)}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn btn-sm" onClick={handleCaptureSelection}>
            <Highlighter size={14} /> Highlight & Lấy từ đang bôi đen
          </button>
          {highlights.length > 0 && (
            <button className="btn btn-sm" onClick={() => setHighlights([])}>Xóa highlight</button>
          )}
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            (Mẹo: Bôi đen cụm từ trong bài đọc rồi bấm nút trên để vừa tô vàng vừa điền vào sổ từ vựng)
          </span>
        </div>
      </div>

      {statusMsg && <div className="notice-box info" style={{ marginBottom: '16px' }}>{statusMsg}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left Panel: Passage */}
        <div className="card" style={{ maxHeight: '640px', overflowY: 'auto' }}>
          <h2 className="section-heading" style={{ marginBottom: '12px' }}>{passage.title}</h2>
          {passage.paragraphs.map((para, idx) => {
            const paraNum = idx + 1;
            const flagged = flaggedParas.includes(paraNum);
            return (
              <div
                key={paraNum}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  background: flagged ? 'var(--warning-light)' : 'transparent',
                  border: flagged ? '1px solid #F3DFB6' : '1px solid transparent'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>Đoạn {paraNum}</span>
                  <button
                    className="btn btn-sm"
                    style={{ padding: '2px 8px', fontSize: '11.5px' }}
                    onClick={() => toggleFlagParagraph(paraNum)}
                  >
                    <Flag size={12} /> {flagged ? 'Bỏ đánh dấu' : 'Xem lại đoạn này'}
                  </button>
                </div>
                <p style={{ fontSize: '15.5px', lineHeight: 1.75 }}>{renderParagraphWithHighlights(para)}</p>
              </div>
            );
          })}

          {/* Direct Vocab Saving Form */}
          <form onSubmit={handleSaveWordInline} className="notice-box info" style={{ marginTop: '14px' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <BookmarkPlus size={15} /> Lưu từ vựng trực tiếp (kèm nguồn bài & đoạn)
            </strong>
            <div className="grid-2" style={{ gap: '10px' }}>
              <input className="input" required placeholder="Từ / cụm từ..." value={wordInput} onChange={e => setWordInput(e.target.value)} />
              <input className="input" required placeholder="Nghĩa tiếng Việt..." value={meaningInput} onChange={e => setMeaningInput(e.target.value)} />
              <input className="input" type="number" min={1} max={passage.paragraphs.length} placeholder="Đoạn số..." value={paraNumInput} onChange={e => setParaNumInput(e.target.value)} />
              <input className="input" placeholder="Câu trích dẫn ngữ cảnh (tùy chọn)" value={sentenceInput} onChange={e => setSentenceInput(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '10px' }}>
              Save to Vocabulary Notebook
            </button>
          </form>
        </div>

        {/* Right Panel: Questions & Evidence Analysis */}
        <div className="card">
          <div className="card-header">
            <h2 className="section-heading">Câu hỏi ({Object.keys(answers).length}/{passage.questions.length} đã chọn)</h2>
            <span className="badge badge-neutral">Trạng thái: {submitted ? 'Đã chấm' : 'Đang làm'}</span>
          </div>

          {passage.questions.map(q => {
            const ok = submitted ? isQuestionCorrect(q.id) : false;
            return (
              <div key={q.id} style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span className="badge badge-neutral">{q.type.toUpperCase()}</span>
                  {submitted && (
                    <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>
                      {ok ? 'Đúng' : 'Sai'}
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 600, marginBottom: '10px' }}>{q.prompt}</div>

                {q.options && q.options.length > 0 ? (
                  q.options.map(opt => (
                    <label key={opt} style={{ display: 'flex', gap: '8px', padding: '5px 0', cursor: 'pointer', fontSize: '14.5px' }}>
                      <input
                        type="radio"
                        name={q.id}
                        disabled={submitted}
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswers(prev => ({ ...prev, [q.id]: opt }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))
                ) : (
                  <input
                    className="input"
                    disabled={submitted}
                    placeholder="Gõ đáp án chính xác..."
                    value={answers[q.id] || ''}
                    onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                  />
                )}

                {submitted && (
                  <div className={`notice-box ${ok ? 'success' : 'danger'}`} style={{ marginTop: '10px', fontSize: '13.5px' }}>
                    <div><strong>Đáp án bạn chọn:</strong> {answers[q.id] || '(Trống)'} | <strong>Đáp án đúng:</strong> {q.correctAnswer}</div>
                    <div style={{ marginTop: '4px' }}><strong>Vị trí:</strong> Đoạn [{q.paragraphNumber}] — <em>“{q.evidenceQuote}”</em></div>
                    <div><strong>Từ khóa & Paraphrase:</strong> {q.questionKeywords} → {q.passageParaphrase}</div>
                    <div><strong>Giải thích:</strong> {q.explanationVi}</div>
                    <div><strong>Vì sao đáp án khác sai:</strong> {q.distractorAnalysisVi}</div>
                    {q.relatedLessonId && (
                      <button
                        className="btn btn-sm"
                        style={{ marginTop: '6px' }}
                        onClick={() => onNavigate('english-foundation', q.relatedLessonId)}
                      >
                        Ôn kiến thức nền tảng liên quan
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {!submitted ? (
              <button className="btn btn-primary" onClick={handleSubmitReading}>Nộp bài & Phân tích bằng chứng</button>
            ) : (
              <button
                className="btn"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                  setSecondsLeft(passage.recommendedMinutes * 60);
                  setStatusMsg('');
                }}
              >
                Làm lại bài này
              </button>
            )}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            Hồ sơ hiện tại đang xem: {state.profile.examType} (bạn có thể chọn cả bài Academic và General Training ở menu trên).
          </div>
        </div>
      </div>
    </div>
  );
};