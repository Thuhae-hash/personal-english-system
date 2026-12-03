import React from 'react';
import type { AppDatabaseState, LessonStatus, NavRouteId } from '../types';
import {
  FOUNDATION_LESSONS,
  LEARNING_STAGES,
} from '../content/foundationCurriculum';

interface LearningPathPageProps {
  state: AppDatabaseState;
  onNavigate: (route: NavRouteId, lessonId?: string) => void;
}

const STATUS_BADGE: Record<LessonStatus, { label: string; cls: string }> = {
  not_started: { label: 'Chưa học', cls: 'badge-neutral' },
  in_progress: { label: 'Đang học', cls: 'badge-warning' },
  completed: { label: 'Đã hoàn thành', cls: '' },
  needs_review: { label: 'Cần ôn lại (<80%)', cls: 'badge-danger' },
  mastered: { label: 'Thành thạo (Mastered)', cls: 'badge-success' },
};

export const LearningPathPage: React.FC<LearningPathPageProps> = ({
  state,
  onNavigate,
}) => {
  return (
    <div>
      <div className="card">
        <h1 className="page-title">
          Lộ trình cá nhân hóa 6 giai đoạn (My Learning Path)
        </h1>
        <p className="page-subtitle">
          Từ A1–A2 lên IELTS Band 7.0+. Bạn có thể mở học linh hoạt giữa
          Foundation và IELTS mà không bị khóa cứng; trạng thái{' '}
          <strong>Mastered</strong> chỉ được cấp khi bạn vượt qua bài kiểm tra
          cuối bài (≥ 80%).
        </p>
      </div>

      {LEARNING_STAGES.map((stage) => {
        const stageLessons = FOUNDATION_LESSONS.filter(
          (l) => l.stageId === stage.id
        );
        const masteredCount = stageLessons.filter(
          (l) => state.lessonProgress[l.id]?.status === 'mastered'
        ).length;

        return (
          <div key={stage.id} className="card">
            <div className="card-header">
              <div>
                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <span className="badge">{stage.cefrRange}</span>
                  <span className="badge badge-neutral">
                    Mục tiêu: {stage.targetBandRange}
                  </span>
                </div>
                <h2 className="section-heading">{stage.title}</h2>
                <p className="page-subtitle">{stage.description}</p>
              </div>
              {stageLessons.length > 0 && (
                <span className="badge badge-success">
                  {masteredCount}/{stageLessons.length} Mastered
                </span>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap',
                marginBottom: '14px',
              }}
            >
              {stage.topics.map((t) => (
                <span key={t} className="badge badge-neutral">
                  {t}
                </span>
              ))}
            </div>

            {stageLessons.length > 0 ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                {stageLessons.map((lesson) => {
                  const prog = state.lessonProgress[lesson.id];
                  const st: LessonStatus = prog?.status || 'not_started';
                  const meta = STATUS_BADGE[st];
                  return (
                    <div
                      key={lesson.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 14px',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14.5px' }}>
                          {lesson.title}
                        </div>
                        <div
                          style={{
                            fontSize: '12.5px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {lesson.moduleCode} • {lesson.estimatedMinutes} phút
                          {prog?.independentScorePct !== null &&
                          prog?.independentScorePct !== undefined
                            ? ` • Điểm kiểm tra gần nhất: ${prog.independentScorePct}%`
                            : ''}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          alignItems: 'center',
                        }}
                      >
                        <span className={`badge ${meta.cls}`}>
                          {meta.label}
                        </span>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            onNavigate('english-foundation', lesson.id)
                          }
                        >
                          {st === 'not_started' ? 'Bắt đầu học' : 'Mở bài học'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="notice-box">
                Các bài học chuyên sâu của giai đoạn {stage.id} sẽ được mở rộng
                cùng các mô-đun IELTS Practice ở Phase 3.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
