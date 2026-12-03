import React, { useMemo, useState } from 'react';
import { Volume2, Plus } from 'lucide-react';
import type {
  AppDatabaseState,
  CefrLevel,
  VocabItem,
  VocabMasteryStatus,
} from '../types';
import { speakEnglish } from '../services/plannerEngine';

interface VocabularyNotebookPageProps {
  state: AppDatabaseState;
  onSaveVocabItem: (item: VocabItem) => void;
  onUpdateVocabItem: (item: VocabItem) => void;
}

export const VocabularyNotebookPage: React.FC<VocabularyNotebookPageProps> = ({
  state,
  onSaveVocabItem,
  onUpdateVocabItem,
}) => {
  const [statusTab, setStatusTab] = useState<'all' | VocabMasteryStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    state.vocabulary[0]?.id || ''
  );
  const [showAddForm, setShowAddForm] = useState(false);

  // Practice mode states
  const [practiceMode, setPracticeMode] = useState<
    'none' | 'flashcard' | 'recall'
  >('none');
  const [showBack, setShowBack] = useState(false);
  const [recallInput, setRecallInput] = useState('');
  const [recallFeedback, setRecallFeedback] = useState('');

  // Add form
  const [newWord, setNewWord] = useState('');
  const [newIpa, setNewIpa] = useState('');
  const [newPos, setNewPos] = useState('noun');
  const [newVi, setNewVi] = useState('');
  const [newEnDef, setNewEnDef] = useState('');
  const [newEx, setNewEx] = useState('');
  const [newCol, setNewCol] = useState('');
  const [newTopic, setNewTopic] = useState('Everyday English');
  const [newDiff, setNewDiff] = useState<CefrLevel>('A2');

  const filteredList = useMemo(() => {
    return state.vocabulary.filter((v) => {
      const matchStatus = statusTab === 'all' || v.status === statusTab;
      const q = search.trim().toLowerCase();
      const matchText =
        !q ||
        v.word.toLowerCase().includes(q) ||
        v.meaningVi.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q);
      return matchStatus && matchText;
    });
  }, [state.vocabulary, statusTab, search]);

  const selectedItem =
    state.vocabulary.find((v) => v.id === selectedId) || filteredList[0];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newVi.trim()) return;
    const now = new Date().toISOString();
    const item: VocabItem = {
      id: `voc_${Date.now()}`,
      word: newWord.trim(),
      ipa: newIpa.trim(),
      partOfSpeech: newPos,
      meaningVi: newVi.trim(),
      definitionEn: newEnDef.trim(),
      exampleSentence: newEx.trim(),
      collocations: newCol
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      synonyms: [],
      antonyms: [],
      wordFamily: [],
      paraphrases: [],
      topic: newTopic.trim() || 'General',
      difficulty: newDiff,
      originalSource: {
        skill: 'Manual Entry',
        title: 'Người học tự thêm',
        dateAdded: now.slice(0, 10),
      },
      status: 'new',
      intervalDays: 0,
      nextReviewAt: now,
      reviewHistory: [],
    };
    onSaveVocabItem(item);
    setSelectedId(item.id);
    setNewWord('');
    setNewIpa('');
    setNewVi('');
    setNewEnDef('');
    setNewEx('');
    setNewCol('');
    setShowAddForm(false);
  };

  const applyReviewResult = (
    item: VocabItem,
    correct: boolean,
    mode: 'flashcard' | 'sentence'
  ) => {
    const nextInterval = correct
      ? Math.max(1, item.intervalDays === 0 ? 1 : item.intervalDays * 2)
      : 0;
    const nextDate = new Date(
      Date.now() + nextInterval * 24 * 60 * 60 * 1000
    ).toISOString();
    const newHistory = [
      ...item.reviewHistory,
      { reviewedAt: new Date().toISOString(), mode, correct },
    ];
    const recentCorrectCount = newHistory.filter((h) => h.correct).length;

    let nextStatus: VocabMasteryStatus = item.status;
    if (!correct) nextStatus = 'learning';
    else if (recentCorrectCount >= 4 && nextInterval >= 7)
      nextStatus = 'mastered';
    else if (recentCorrectCount >= 2) nextStatus = 'familiar';
    else nextStatus = 'review';

    onUpdateVocabItem({
      ...item,
      intervalDays: nextInterval,
      nextReviewAt: nextDate,
      status: nextStatus,
      reviewHistory: newHistory,
    });
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">
              Vocabulary Notebook (Sổ tay từ vựng dùng chung)
            </h1>
            <p className="page-subtitle">
              Lưu từ kèm ngữ cảnh gốc, collocations và ôn tập lặp lại thích ứng
              (không đánh dấu Mastered chỉ vì lật thẻ).
            </p>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddForm((v) => !v)}
          >
            <Plus size={15} /> Thêm từ mới
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="notice-box info"
            style={{ marginBottom: '16px' }}
          >
            <div className="grid-3">
              <div>
                <label className="field-label">Từ / Cụm từ *</label>
                <input
                  className="input"
                  required
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="VD: mitigate"
                />
              </div>
              <div>
                <label className="field-label">Phiên âm IPA</label>
                <input
                  className="input"
                  value={newIpa}
                  onChange={(e) => setNewIpa(e.target.value)}
                  placeholder="/ˈmɪt.ɪ.ɡeɪt/"
                />
              </div>
              <div>
                <label className="field-label">Loại từ</label>
                <select
                  className="select"
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value)}
                >
                  <option value="noun">Noun</option>
                  <option value="verb">Verb</option>
                  <option value="adjective">Adjective</option>
                  <option value="adverb">Adverb</option>
                  <option value="phrase">Phrase</option>
                </select>
              </div>
              <div>
                <label className="field-label">Nghĩa tiếng Việt *</label>
                <input
                  className="input"
                  required
                  value={newVi}
                  onChange={(e) => setNewVi(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Chủ đề & Mức độ</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    className="input"
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                  />
                  <select
                    className="select"
                    style={{ width: '90px' }}
                    value={newDiff}
                    onChange={(e) => setNewDiff(e.target.value as CefrLevel)}
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label">
                  Collocations (cách nhau dấu phẩy)
                </label>
                <input
                  className="input"
                  value={newCol}
                  onChange={(e) => setNewCol(e.target.value)}
                  placeholder="mitigate risks, mitigate impact"
                />
              </div>
            </div>
            <div style={{ marginTop: '10px' }}>
              <label className="field-label">Câu ví dụ tiếng Anh</label>
              <input
                className="input"
                value={newEx}
                onChange={(e) => setNewEx(e.target.value)}
              />
            </div>
            <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary btn-sm">
                Lưu từ vào sổ tay
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowAddForm(false)}
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {(
              [
                'all',
                'new',
                'learning',
                'review',
                'familiar',
                'mastered',
              ] as const
            ).map((st) => (
              <button
                key={st}
                className={`btn btn-sm ${
                  statusTab === st ? 'btn-primary' : ''
                }`}
                onClick={() => setStatusTab(st)}
              >
                {st.toUpperCase()}
              </button>
            ))}
          </div>
          <input
            className="input"
            style={{ maxWidth: '280px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm từ, nghĩa, chủ đề..."
          />
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 className="section-heading" style={{ marginBottom: '12px' }}>
            Danh sách ({filteredList.length} từ)
          </h2>
          {filteredList.length === 0 ? (
            <div className="empty-state">Chưa có từ nào trong mục lọc này.</div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxHeight: '520px',
                overflowY: 'auto',
              }}
            >
              {filteredList.map((v) => (
                <div
                  key={v.id}
                  onClick={() => {
                    setSelectedId(v.id);
                    setPracticeMode('none');
                    setShowBack(false);
                    setRecallFeedback('');
                  }}
                  style={{
                    padding: '10px 12px',
                    border:
                      selectedItem?.id === v.id
                        ? '2px solid var(--primary)'
                        : '1px solid var(--border)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    background:
                      selectedItem?.id === v.id
                        ? 'var(--primary-light)'
                        : 'var(--surface)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong>
                      {v.word}{' '}
                      <span
                        style={{
                          fontWeight: 400,
                          fontSize: '12.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {v.ipa}
                      </span>
                    </strong>
                    <span className="badge badge-neutral">{v.status}</span>
                  </div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {v.meaningVi}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedItem && (
          <div className="card">
            <div className="card-header">
              <div>
                <div
                  style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
                >
                  <h2
                    style={{
                      fontSize: '24px',
                      fontWeight: 700,
                      color: 'var(--primary-dark)',
                    }}
                  >
                    {selectedItem.word}
                  </h2>
                  <button
                    className="btn btn-sm"
                    onClick={() =>
                      speakEnglish(
                        selectedItem.word,
                        state.profile.preferredAccent
                      )
                    }
                  >
                    <Volume2 size={15} /> Nghe
                  </button>
                </div>
                <div
                  style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}
                >
                  {selectedItem.ipa} • {selectedItem.partOfSpeech} •{' '}
                  {selectedItem.topic} ({selectedItem.difficulty})
                </div>
              </div>
              <span className="badge">{selectedItem.status}</span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                fontSize: '14.5px',
                marginBottom: '16px',
              }}
            >
              <div>
                <strong>Nghĩa tiếng Việt:</strong> {selectedItem.meaningVi}
              </div>
              {selectedItem.definitionEn && (
                <div>
                  <strong>English definition:</strong>{' '}
                  {selectedItem.definitionEn}
                </div>
              )}
              <div>
                <strong>Ví dụ:</strong>{' '}
                <em>{selectedItem.exampleSentence || 'Chưa có ví dụ.'}</em>
              </div>
              {selectedItem.collocations.length > 0 && (
                <div>
                  <strong>Collocations:</strong>{' '}
                  {selectedItem.collocations.join(' • ')}
                </div>
              )}
              {selectedItem.synonyms.length > 0 && (
                <div>
                  <strong>Synonyms / Paraphrases:</strong>{' '}
                  {[...selectedItem.synonyms, ...selectedItem.paraphrases].join(
                    ', '
                  )}
                </div>
              )}
              {selectedItem.wordFamily.length > 0 && (
                <div>
                  <strong>Word Family:</strong>{' '}
                  {selectedItem.wordFamily.join(', ')}
                </div>
              )}
              <div className="notice-box" style={{ fontSize: '13px' }}>
                <strong>Nguồn lưu:</strong> {selectedItem.originalSource.skill}{' '}
                — {selectedItem.originalSource.title} (
                {selectedItem.originalSource.dateAdded})
                {selectedItem.originalSource.sentence && (
                  <div>Câu gốc: “{selectedItem.originalSource.sentence}”</div>
                )}
              </div>
              <div>
                <label className="field-label">
                  Câu tự đặt của bạn (Active Use):
                </label>
                <input
                  className="input"
                  value={selectedItem.learnerSentence || ''}
                  placeholder="Viết 1 câu sử dụng từ này..."
                  onChange={(e) =>
                    onUpdateVocabItem({
                      ...selectedItem,
                      learnerSentence: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            {/* Interactive Review Modes */}
            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom: '12px',
                }}
              >
                <button
                  className={`btn btn-sm ${
                    practiceMode === 'flashcard' ? 'btn-primary' : ''
                  }`}
                  onClick={() => {
                    setPracticeMode('flashcard');
                    setShowBack(false);
                  }}
                >
                  Ôn Flashcard
                </button>
                <button
                  className={`btn btn-sm ${
                    practiceMode === 'recall' ? 'btn-primary' : ''
                  }`}
                  onClick={() => {
                    setPracticeMode('recall');
                    setRecallInput('');
                    setRecallFeedback('');
                  }}
                >
                  Kiểm tra Active Recall (Gõ lại từ)
                </button>
              </div>

              {practiceMode === 'flashcard' && (
                <div className="notice-box info">
                  <div
                    style={{
                      textAlign: 'center',
                      cursor: 'pointer',
                      padding: '12px',
                    }}
                    onClick={() => setShowBack((b) => !b)}
                  >
                    <div style={{ fontSize: '18px', fontWeight: 700 }}>
                      {showBack ? selectedItem.meaningVi : selectedItem.word}
                    </div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      (Nhấn để lật thẻ)
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: '8px',
                      marginTop: '10px',
                    }}
                  >
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => {
                        applyReviewResult(selectedItem, false, 'flashcard');
                        setPracticeMode('none');
                      }}
                    >
                      Chưa nhớ (Ôn sớm)
                    </button>
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => {
                        applyReviewResult(selectedItem, true, 'flashcard');
                        setPracticeMode('none');
                      }}
                    >
                      Nhớ rõ (Giãn lịch ôn)
                    </button>
                  </div>
                </div>
              )}

              {practiceMode === 'recall' && (
                <div className="notice-box info">
                  <div style={{ marginBottom: '6px' }}>
                    <strong>Nghĩa:</strong> {selectedItem.meaningVi}
                  </div>
                  <input
                    className="input"
                    value={recallInput}
                    onChange={(e) => setRecallInput(e.target.value)}
                    placeholder="Gõ chính xác từ tiếng Anh..."
                    style={{ marginBottom: '8px' }}
                  />
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const ok =
                        recallInput.trim().toLowerCase() ===
                        selectedItem.word.toLowerCase();
                      applyReviewResult(selectedItem, ok, 'sentence');
                      setRecallFeedback(
                        ok
                          ? '✅ Chính xác! Lịch ôn đã được giãn ra.'
                          : `❌ Chưa đúng (Đáp án: ${selectedItem.word}). Lịch ôn đã rút ngắn lại.`
                      );
                    }}
                  >
                    Kiểm tra
                  </button>
                  {recallFeedback && (
                    <div style={{ marginTop: '8px', fontWeight: 600 }}>
                      {recallFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
