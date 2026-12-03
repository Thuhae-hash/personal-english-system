import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Clock, Copy, Volume2, Download } from 'lucide-react';
import type { AppDatabaseState, AttemptRecord } from '../types';
import { SPEAKING_TOPICS } from '../content/ieltsContent';
import { saveSpeakingAudioBlob } from '../services/audioStorageService';
import { speakEnglish } from '../services/plannerEngine';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeakingPageProps {
  state: AppDatabaseState;
  initialTopicId?: string;
  onSaveAttempt: (attempt: AttemptRecord) => void;
}

export const SpeakingPage: React.FC<SpeakingPageProps> = ({
  state,
  initialTopicId,
  onSaveAttempt
}) => {
  const [topicId, setTopicId] = useState(initialTopicId || SPEAKING_TOPICS[0].id);
  const [timerMode, setTimerMode] = useState<'idle' | 'prep' | 'speak'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string>('');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [speechRecSupported, setSpeechRecSupported] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<SpeechRecognitionLike | null>(null);
  const recordStartRef = useRef<number>(0);

  const topic = SPEAKING_TOPICS.find(t => t.id === topicId) || SPEAKING_TOPICS[0];

  useEffect(() => {
    if (initialTopicId) setTopicId(initialTopicId);
  }, [initialTopicId]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    setSpeechRecSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    setTimerMode('idle');
    setSecondsLeft(0);
    setRecordedBlob(null);
    setRecordedUrl('');
    setTranscript('');
    setStatusMsg('');
  }, [topic.id]);

  useEffect(() => {
    if (timerMode === 'idle') return;
    const id = window.setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          window.clearInterval(id);
          setTimerMode('idle');
          setStatusMsg('Đã hết thời gian đếm ngược!');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerMode]);

  const startTimer = (mode: 'prep' | 'speak', secs: number) => {
    setTimerMode(mode);
    setSecondsLeft(secs);
  };

  const handleStartRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatusMsg('Trình duyệt không hỗ trợ thu âm hoặc trang chưa chạy trên HTTPS.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
        setRecordSeconds(Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000)));
        stream.getTracks().forEach(t => t.stop());
      };

      recordStartRef.current = Date.now();
      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
      setRecordedBlob(null);
      setRecordedUrl('');
      setStatusMsg('Đang thu âm... Hãy trả lời câu hỏi tự nhiên vào Micro.');

      // Optional browser Speech-to-Text helper
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.lang = state.profile.preferredAccent;
          rec.continuous = true;
          rec.interimResults = false;
          rec.onresult = ev => {
            const pieces: string[] = [];
            for (let i = 0; i < ev.results.length; i++) {
              const item = ev.results[i][0];
              if (item?.transcript) pieces.push(item.transcript);
            }
            if (pieces.length > 0) setTranscript(pieces.join(' '));
          };
          rec.onerror = () => {};
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // Ignore SpeechRecognition error
        }
      }
    } catch {
      setStatusMsg('Không mở được Micro. Hãy cấp quyền Micro cho trình duyệt.');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore
      }
      speechRecRef.current = null;
    }
    setIsRecording(false);
    setStatusMsg('Đã thu âm xong! Bạn có thể nghe lại, chỉnh transcript (nếu có) và bấm Lưu bài nói.');
  };

  const handleSubmitAttempt = async () => {
    if (!recordedBlob && !transcript.trim()) {
      setStatusMsg('Hãy thu âm hoặc nhập nội dung câu trả lời trước khi lưu.');
      return;
    }
    const now = new Date().toISOString();
    const audioId = recordedBlob ? `spk_audio_${Date.now()}` : undefined;
    if (recordedBlob && audioId) {
      try {
        await saveSpeakingAudioBlob(audioId, recordedBlob);
      } catch {
        setStatusMsg('Lưu file âm thanh vào IndexedDB thất bại, chỉ lưu được bản ghi văn bản.');
      }
    }

    onSaveAttempt({
      id: `att_spk_${Date.now()}`,
      skill: 'speaking',
      title: topic.title,
      mode: 'guided',
      createdAt: now,
      durationSeconds: recordSeconds,
      audioId,
      transcript: transcript.trim(),
      content: transcript.trim() || '(Bản thu âm lưu cục bộ trong IndexedDB)',
      scoreLabel: `${topic.part} • ${recordSeconds}s${audioId ? ' (Có audio cục bộ)' : ''}`
    });
    setStatusMsg(
      'Đã lưu bài nói mới vào Study History! File audio được giữ an toàn trong IndexedDB thiết bị này (tuân thủ gói Firebase Spark).'
    );
  };

  const handleCopyPrompt = () => {
    const text = `Bạn là giám khảo IELTS Speaking. Người học trình độ ${state.profile.currentLevel}, mục tiêu Band ${state.profile.targetOverallBand.toFixed(1)}, giải thích bằng tiếng Việt.\nLƯU Ý BẮT BUỘC: Chỉ đánh giá 3 tiêu chí từ transcript (Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy). Tuyệt đối KHÔNG chấm điểm Pronunciation chỉ từ văn bản, hãy ghi rõ Pronunciation: Not Assessed.\n\nCâu hỏi (${topic.part}): ${topic.questions.join(' | ')}\n\nTranscript câu trả lời của tôi:\n${transcript || '(Chưa có transcript)'}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setStatusMsg('Đã copy câu hỏi + transcript + quy tắc chấm trung thực sang Clipboard!');
      });
    }
  };

  const speakingHistory = state.attempts.filter(a => a.skill === 'speaking');

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span className="badge">{topic.part}</span>
              <span className="badge badge-neutral">{topic.level}</span>
              <span className="badge badge-neutral">{topic.topic}</span>
            </div>
            <h1 className="page-title">IELTS Speaking Studio</h1>
          </div>
          <select className="select" style={{ width: 'auto', maxWidth: '340px' }} value={topic.id} onChange={e => setTopicId(e.target.value)}>
            {SPEAKING_TOPICS.map(t => (
              <option key={t.id} value={t.id}>[{t.part} • {t.level}] {t.title}</option>
            ))}
          </select>
        </div>
      </div>

      {statusMsg && <div className="notice-box info" style={{ marginBottom: '16px' }}>{statusMsg}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Cue Card & Timers */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '10px' }}>{topic.title}</h2>
          <div className="notice-box" style={{ marginBottom: '12px' }}>
            {topic.questions.map((q, i) => (
              <p key={i} style={{ fontWeight: 600, marginBottom: '6px' }}>{q}</p>
            ))}
            {topic.cueCardBullets && (
              <ul style={{ paddingLeft: '20px', marginTop: '8px', fontSize: '14.5px' }}>
                {topic.cueCardBullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '14px' }}>
            {topic.prepSeconds > 0 && (
              <button className="btn btn-sm" onClick={() => startTimer('prep', topic.prepSeconds)}>
                <Clock size={14} /> Chuẩn bị ({topic.prepSeconds}s)
              </button>
            )}
            <button className="btn btn-sm" onClick={() => startTimer('speak', topic.speakSeconds)}>
              <Clock size={14} /> Bấm giờ nói ({topic.speakSeconds}s)
            </button>
            {timerMode !== 'idle' && (
              <span className="badge badge-warning">
                {timerMode === 'prep' ? 'Đang chuẩn bị' : 'Đang nói'}: {secondsLeft}s
              </span>
            )}
          </div>

          <div className="notice-box info" style={{ marginBottom: '12px', fontSize: '13.5px' }}>
            <strong>Chiến thuật:</strong> {topic.strategyTipVi}
          </div>

          <div>
            <strong style={{ fontSize: '13.5px' }}>Cụm từ gợi ý (bấm để nghe phát âm):</strong>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
              {topic.usefulPhrases.map(ph => (
                <button
                  key={ph}
                  className="btn btn-sm"
                  onClick={() => speakEnglish(ph, state.profile.preferredAccent)}
                >
                  <Volume2 size={13} /> {ph}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Recording, Transcript & Strict Pronunciation Rule */}
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '10px' }}>Phòng thu âm & Lưu bài nói</h2>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
            <button className="btn btn-danger" onClick={handleStartRecording} disabled={isRecording}>
              <Mic size={15} /> {isRecording ? 'Đang thu âm...' : 'Bắt đầu thu âm'}
            </button>
            <button className="btn" onClick={handleStopRecording} disabled={!isRecording}>
              <Square size={15} /> Dừng thu
            </button>
            {recordedUrl && (
              <a className="btn btn-sm" href={recordedUrl} download={`speaking-${topic.part}.webm`}>
                <Download size={14} /> Tải file .webm
              </a>
            )}
          </div>

          {recordedUrl && (
            <audio controls src={recordedUrl} style={{ width: '100%', marginBottom: '14px' }} />
          )}

          <div style={{ marginBottom: '12px' }}>
            <label className="field-label">
              Transcript bài nói {speechRecSupported ? '(Tự ghi nháp khi thu âm hoặc tự chỉnh sửa)' : '(Trình duyệt chưa hỗ trợ nhận diện giọng nói, bạn có thể tự gõ nháp)'}
            </label>
            <textarea
              className="textarea"
              rows={5}
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              placeholder="Nội dung bài nói của bạn..."
            />
          </div>

          <div className="notice-box warning" style={{ fontSize: '13px', marginBottom: '14px' }}>
            <strong>Nguyên tắc đánh giá Speaking:</strong> Hệ thống hiện chưa có công cụ phân tích âm thanh chuyên sâu, do đó tiêu chí <strong>Pronunciation</strong> được ghi nhận là <em>Not Assessed (Chưa đánh giá)</em> — tuyệt đối không suy đoán điểm phát âm chỉ dựa vào transcript.
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={handleSubmitAttempt}>
              Lưu bài nói (Study History)
            </button>
            <button className="btn btn-success" onClick={handleCopyPrompt} disabled={!transcript.trim()}>
              <Copy size={14} /> Copy Prompt gửi Gemini (3 tiêu chí)
            </button>
          </div>

          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Đã lưu tổng cộng <strong>{speakingHistory.length}</strong> lượt luyện Speaking trong lịch sử. Bạn có thể nghe lại bản thu ở mục <strong>Study History</strong>.
          </div>
        </div>
      </div>
    </div>
  );
};