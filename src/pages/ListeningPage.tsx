import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Volume2, FileAudio } from 'lucide-react';
import type { AppDatabaseState, AttemptRecord, ErrorBankItem, VocabItem } from '../types';
import { LISTENING_ERROR_CATEGORIES, LISTENING_PRACTICES } from '../content/ieltsContent';

interface ListeningPageProps {
  state: AppDatabaseState;
  initialListeningId?: string;
  onSaveAttempt: (attempt: AttemptRecord) => void;
  onSaveVocab: (item: VocabItem) => void;
  onLogErrors: (items: ErrorBankItem[]) => void;
}

export const ListeningPage: React.FC<ListeningPageProps> = ({
  state,
  initialListeningId,
  onSaveAttempt,
  onSaveVocab,
  onLogErrors
}) => {
  const [itemId, setItemId] = useState(initialListeningId || LISTENING_PRACTICES[0].id);
  const [studyMode, setStudyMode] = useState<'test' | 'analysis'>('test');
  const [playbackRate, setPlaybackRate] = useState(0.95);
  const [volume, setVolume] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentLineIdx, setCurrentLineIdx] = useState<number>(-1);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [notes, setNotes] = useState('');
  const [selectedErrorTypes, setSelectedErrorTypes] = useState<Record<string, string>>({});
  const [localAudioUrl, setLocalAudioUrl] = useState<string>('');
  const [quickWord, setQuickWord] = useState('');
  const [quickMeaning, setQuickMeaning] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const cancelledRef = useRef(false);
  const item = LISTENING_PRACTICES.find(x => x.id === itemId) || LISTENING_PRACTICES[0];

  useEffect(() => {
    if (initialListeningId) setItemId(initialListeningId);
  }, [initialListeningId]);

  useEffect(() => {
    stopSimulatedAudio();
    setAnswers({});
    setSubmitted(false);
    setSelectedErrorTypes({});
    setStatusMsg('');
  }, [item.id]);

  useEffect(() => {
    return () => stopSimulatedAudio();
  }, []);

  const stopSimulatedAudio = () => {
    cancelledRef.current = true;
    setIsSpeaking(false);
    setCurrentLineIdx(-1);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const playSimulatedAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusMsg('Trình duyệt không hỗ trợ đọc giọng nói tự động. Bạn hãy tải tệp MP3 từ máy ở mục bên dưới.');
      return;
    }
    stopSimulatedAudio();
    cancelledRef.current = false;
    setIsSpeaking(true);

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(v => v.lang.startsWith(state.profile.preferredAccent)) ||
      voices.find(v => v.lang.startsWith('en'));

    let idx = 0;
    const speakNext = () => {
      if (cancelledRef.current || idx >= item.transcriptLines.length) {
        setIsSpeaking(false);
        setCurrentLineIdx(-1);
        return;
      }
      setCurrentLineIdx(idx);
      const line = item.transcriptLines[idx];
      const utter = new SpeechSynthesisUtterance(line.text);
      utter.lang = state.profile.preferredAccent;
      utter.rate = playbackRate;
      utter.volume = volume;
      if (preferredVoice) utter.voice = preferredVoice;
      utter.onend = () => {
        idx++;
        speakNext();
      };
      utter.onerror = () => {
        setIsSpeaking(false);
        setCurrentLineIdx(-1);
      };
      window.speechSynthesis.speak(utter);
    };
    speakNext();
  };

  const checkCorrect = (qId: string): boolean => {
    const q = item.questions.find(x => x.id === qId);
    if (!q) return false;
    const u = (answers[q.id] || '').trim();
    if (!u) return false;
    if (q.options && q.options.length > 0) return u === q.correctAnswer;
    const accepted = (q.acceptedAnswers || [q.correctAnswer]).map(a => a.toLowerCase());
    return accepted.includes(u.toLowerCase());
  };

  const handleSubmit = () => {
    setSubmitted(true);
    stopSimulatedAudio();

    let correctCount = 0;
    const now = new Date().toISOString();
    const errs: ErrorBankItem[] = [];

    item.questions.forEach(q => {
      if (checkCorrect(q.id)) {
        correctCount++;
      } else {
        const line = item.transcriptLines[q.evidenceLineIndex];
        errs.push({
          id: `err_list_${q.id}_${Date.now()}`,
          originalResponse: answers[q.id] || '(Chưa điền)',
          correctAnswer: q.correctAnswer,
          explanation: `${q.explanationVi} | Distractor: ${q.distractorNote}`,
          evidence: `${line.speaker}: "${line.text}"`,
          errorType: selectedErrorTypes[q.id] || 'Listening Comprehension',
          relatedSkill: 'Listening',
          dateFound: now,
          repetitionCount: 1,
          reviewStatus: 'new',
          nextReviewAt: now
        });
      }
    });

    const pct = Math.round((correctCount / item.questions.length) * 100);
    onSaveAttempt({
      id: `att_list_${Date.now()}`,
      skill: 'listening',
      title: item.title,
      mode: studyMode === 'test' ? 'timed' : 'guided',
      createdAt: now,
      scorePct: pct,
      scoreLabel: `${correctCount}/${item.questions.length} (${pct}%)`,
      content: JSON.stringify(answers)
    });
    if (errs.length > 0) onLogErrors(errs);
    setStatusMsg(`Hoàn thành Listening: ${correctCount}/${item.questions.length} câu đúng (${pct}%). Transcript đã được mở khóa để đối chiếu!`);
  };

  const transcriptVisible = submitted || studyMode === 'analysis';

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span className="badge">Section {item.section}</span>
              <span className="badge badge-neutral">{item.level}</span>
              <span className="badge badge-neutral">{item.sourceLabel}</span>
            </div>
            <h1 className="page-title">IELTS Listening Practice</h1>
            <p className="page-subtitle">{item.contextIntroVi}</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select className="select" style={{ width: 'auto' }} value={item.id} onChange={e => setItemId(e.target.value)}>
              {LISTENING_PRACTICES.map(p => (
                <option key={p.id} value={p.id}>
                  [Section {p.section} • {p.level}] {p.title}
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={studyMode}
              onChange={e => setStudyMode(e.target.value as 'test' | 'analysis')}
            >
              <option value="test">Chế độ thi (Ẩn Transcript tới khi nộp)</option>
              <option value="analysis">Chế độ học phân tích (Mở Transcript)</option>
            </select>
          </div>
        </div>
      </div>

      {statusMsg && <div className="notice-box info" style={{ marginBottom: '16px' }}>{statusMsg}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Audio Player, Local MP3, Notes & Transcript */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="card" style={{ marginBottom: 0 }}>
            <h2 className="section-heading" style={{ marginBottom: '10px' }}>Trình phát Audio ({item.title})</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px' }}>
              <button className="btn btn-primary btn-sm" onClick={playSimulatedAudio} disabled={isSpeaking}>
                <Play size={14} /> {isSpeaking ? `Đang phát câu ${currentLineIdx + 1}/${item.transcriptLines.length}...` : 'Phát audio luyện nghe'}
              </button>
              <button className="btn btn-sm" onClick={stopSimulatedAudio} disabled={!isSpeaking}>
                <Square size={14} /> Dừng
              </button>
              <select
                className="select"
                style={{ width: 'auto', padding: '5px 8px', fontSize: '13px' }}
                value={playbackRate}
                onChange={e => setPlaybackRate(Number(e.target.value))}
              >
                <option value={0.75}>Tốc độ 0.75x</option>
                <option value={0.95}>Tốc độ chuẩn</option>
                <option value={1.15}>Tốc độ 1.15x</option>
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px' }}>
                <Volume2 size={14} />
                <input type="range" min={0.2} max={1} step={0.1} value={volume} onChange={e => setVolume(Number(e.target.value))} />
              </label>
            </div>

            <div className="progress-bar" style={{ marginBottom: '10px' }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: currentLineIdx >= 0 ? `${((currentLineIdx + 1) / item.transcriptLines.length) * 100}%` : '0%'
                }}
              />
            </div>

            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Lưu ý minh bạch: Audio mô phỏng dùng giọng đọc trình duyệt và không tự tạo dữ liệu timestamp giả.
            </div>

            <div className="notice-box">
              <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileAudio size={14} /> Hoặc mở tệp MP3 luyện nghe riêng trên máy bạn:
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) setLocalAudioUrl(URL.createObjectURL(file));
                }}
              />
              {localAudioUrl && <audio controls src={localAudioUrl} style={{ width: '100%', marginTop: '8px' }} />}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 0 }}>
            <h3 className="section-heading" style={{ marginBottom: '8px' }}>Ghi chú khi nghe (Notes)</h3>
            <textarea
              className="textarea"
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ghi nhanh số liệu, từ khóa bạn nghe được..."
            />
          </div>

          <div className="card" style={{ marginBottom: 0 }}>
            <h3 className="section-heading" style={{ marginBottom: '8px' }}>Transcript</h3>
            {!transcriptVisible ? (
              <div className="notice-box warning">
                Transcript đang được ẩn ở Chế độ thi để rèn phản xạ nghe thực chất. Hãy nộp bài (hoặc chuyển sang Chế độ học phân tích) để mở khóa.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14.5px' }}>
                {item.transcriptLines.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: currentLineIdx === i ? 'var(--primary-light)' : 'var(--bg)'
                    }}
                  >
                    <strong>{line.speaker}:</strong> {line.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Questions & Error Classification */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '12px' }}>Phiếu trả lời (Answer Sheet)</h2>
          {item.questions.map(q => {
            const ok = submitted ? checkCorrect(q.id) : false;
            return (
              <div key={q.id} style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span className="badge badge-neutral">{q.type.toUpperCase()}</span>
                  {submitted && <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>{ok ? 'Đúng' : 'Sai'}</span>}
                </div>
                <div style={{ fontWeight: 600, marginBottom: '8px' }}>{q.prompt}</div>

                {q.options && q.options.length > 0 ? (
                  q.options.map(opt => (
                    <label key={opt} style={{ display: 'flex', gap: '8px', padding: '4px 0', cursor: 'pointer' }}>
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
                    placeholder="Điền câu trả lời..."
                    value={answers[q.id] || ''}
                    onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                  />
                )}

                {submitted && (
                  <div className={`notice-box ${ok ? 'success' : 'danger'}`} style={{ marginTop: '10px', fontSize: '13.5px' }}>
                    <div><strong>Bạn chọn:</strong> {answers[q.id] || '(Trống)'} | <strong>Đáp án đúng:</strong> {q.correctAnswer}</div>
                    <div style={{ marginTop: '4px' }}>
                      <strong>Bằng chứng Transcript:</strong> “{item.transcriptLines[q.evidenceLineIndex]?.text}”
                    </div>
                    <div><strong>Cụm từ báo hiệu:</strong> {q.signalWords} • <strong>Paraphrase:</strong> {q.paraphraseNote}</div>
                    <div><strong>Bẫy Distractor:</strong> {q.distractorNote}</div>
                    <div><strong>Giải thích:</strong> {q.explanationVi}</div>
                    <div><strong>Vì sao phương án khác sai:</strong> {q.wrongOptionsReasonVi}</div>

                    {!ok && (
                      <div style={{ marginTop: '8px' }}>
                        <label className="field-label">Phân loại nguyên nhân sai của bạn:</label>
                        <select
                          className="select"
                          value={selectedErrorTypes[q.id] || LISTENING_ERROR_CATEGORIES[0]}
                          onChange={e => setSelectedErrorTypes(prev => ({ ...prev, [q.id]: e.target.value }))}
                        >
                          {LISTENING_ERROR_CATEGORIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
            {!submitted ? (
              <button className="btn btn-primary" onClick={handleSubmit}>Nộp bài & Phân tích đáp án</button>
            ) : (
              <button className="btn" onClick={() => { setAnswers({}); setSubmitted(false); setStatusMsg(''); }}>Làm lại</button>
            )}
          </div>

          <div className="notice-box info">
            <strong>Lưu nhanh từ mới nghe được vào Vocabulary Notebook:</strong>
            <div className="grid-3" style={{ marginTop: '8px', gap: '8px' }}>
              <input className="input" placeholder="Từ tiếng Anh..." value={quickWord} onChange={e => setQuickWord(e.target.value)} />
              <input className="input" placeholder="Nghĩa tiếng Việt..." value={quickMeaning} onChange={e => setQuickMeaning(e.target.value)} />
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (!quickWord.trim() || !quickMeaning.trim()) return;
                  const now = new Date().toISOString();
                  onSaveVocab({
                    id: `voc_list_${Date.now()}`,
                    word: quickWord.trim(),
                    ipa: '',
                    partOfSpeech: 'phrase',
                    meaningVi: quickMeaning.trim(),
                    definitionEn: '',
                    exampleSentence: item.transcriptLines[0]?.text || '',
                    collocations: [],
                    synonyms: [],
                    antonyms: [],
                    wordFamily: [],
                    paraphrases: [],
                    topic: item.topic,
                    difficulty: item.level,
                    originalSource: { skill: 'Listening', title: item.title, dateAdded: now.slice(0, 10) },
                    status: 'new',
                    intervalDays: 0,
                    nextReviewAt: now,
                    reviewHistory: []
                  });
                  setStatusMsg(`Đã lưu "${quickWord.trim()}" vào Vocabulary Notebook!`);
                  setQuickWord('');
                  setQuickMeaning('');
                }}
              >
                Lưu từ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};