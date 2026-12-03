import React from 'react';
import type { AppDatabaseState, DailyPlanRecord, NavRouteId } from '../types';
import { FOUNDATION_LESSONS } from '../content/foundationCurriculum';
import { getTodayDateKey } from '../services/plannerEngine';

interface DashboardPageProps {
  state: AppDatabaseState;
  todayPlan: DailyPlanRecord;
  onNavigate: (route: NavRouteId, lessonId?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  todayPlan,
  onNavigate,
}) => {
  const { profile } = state;
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? 'Chào buổi sáng'
      : hour < 18
      ? 'Chào buổi chiều'
      : 'Chào buổi tối';
  const todayText = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const masteredLessons = Object.values(state.lessonProgress).filter(
    (p) => p.status === 'mastered'
  ).length;
  const foundationPct = Math.round(
    (masteredLessons / FOUNDATION_LESSONS.length) * 100
  );

  const dueVocabCount = state.vocabulary.filter(
    (v) => new Date(v.nextReviewAt).getTime() <= Date.now()
  ).length;
  const unresolvedErrors = state.errorBank.filter(
    (e) => e.reviewStatus !== 'mastered'
  ).length;

  const completedTasks = todayPlan.tasks.filter(
    (t) => t.status === 'completed'
  ).length;
  const totalTasks = todayPlan.tasks.length;
  const planPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getLatestSkillBand = (
    skill: 'reading' | 'listening' | 'writing' | 'speaking'
  ): string => {
    const found = state.assessments.find(
      (a) => a.skill === skill && a.estimatedBand !== null
    );
    return found && found.estimatedBand !== null
      ? `Band ${found.estimatedBand.toFixed(1)}`
      : 'Chưa đánh giá';
  };

  const validOverallBands = state.assessments.filter(
    (a) => a.estimatedBand !== null
  );
  const overallEstimated =
    validOverallBands.length >= 4
      ? `Band ${(
          Math.round(
            (validOverallBands.reduce((s, a) => s + (a.estimatedBand || 0), 0) /
              validOverallBands.length) *
              2
          ) / 2
        ).toFixed(1)}`
      : 'Chưa đủ dữ liệu';

  const lastLesson =
    FOUNDATION_LESSONS.find((l) => l.id === profile.lastLessonId) ||
    FOUNDATION_LESSONS[0];

  return (
    <div>
      {/* A. Welcome Header */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <div
              style={{
                fontSize: '13px',
                color: 'var(--text-secondary)',
                marginBottom: '4px',
              }}
            >
              {todayText}
            </div>
            <h1 className="page-title">
              {greeting}, {profile.displayName}!
            </h1>
            <p className="page-subtitle">
              Trình độ hiện tại: <strong>{profile.currentLevel}</strong> • Mục
              tiêu:{' '}
              <strong>
                IELTS {profile.examType} Band{' '}
                {profile.targetOverallBand.toFixed(1)}
              </strong>{' '}
              • Quỹ thời gian:{' '}
              <strong>{profile.dailyStudyMinutes} phút/ngày</strong>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={() => onNavigate('english-foundation', lastLesson.id)}
            >
              Tiếp tục học
            </button>
            <button className="btn" onClick={() => onNavigate('daily-plan')}>
              Xem Kế hoạch học tập
            </button>
          </div>
        </div>
      </div>

      {/* B. Today's Learning Plan (Priority #1) & Continue Learning (Priority #2) */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="section-heading">
                Kế hoạch hôm nay ({getTodayDateKey()})
              </h2>
              <p className="page-subtitle">
                Hoàn thành {completedTasks}/{totalTasks} nhiệm vụ ({planPct}%)
              </p>
            </div>
            <button
              className="btn btn-sm"
              onClick={() => onNavigate('daily-plan')}
            >
              Quản lý chi tiết
            </button>
          </div>

          <div className="progress-bar" style={{ marginBottom: '16px' }}>
            <div
              className="progress-bar-fill"
              style={{ width: `${planPct}%` }}
            />
          </div>

          {todayPlan.tasks.slice(0, 4).map((task) => (
            <div
              key={task.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                marginBottom: '8px',
                background:
                  task.status === 'completed' ? 'var(--bg)' : 'var(--surface)',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    textDecoration:
                      task.status === 'completed' ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </div>
                <div
                  style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
                >
                  {task.estimatedMinutes} phút • Ưu tiên:{' '}
                  {task.priority === 'high'
                    ? 'Cao'
                    : task.priority === 'medium'
                    ? 'Trung bình'
                    : 'Cân bằng'}
                </div>
              </div>
              <button
                className={`btn btn-sm ${
                  task.status === 'completed' ? '' : 'btn-primary'
                }`}
                onClick={() =>
                  onNavigate(task.targetRoute, task.targetLessonId)
                }
              >
                {task.status === 'completed' ? 'Xem lại' : 'Bắt đầu'}
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Continue Learning */}
          <div className="card" style={{ marginBottom: 0 }}>
            <div className="card-header" style={{ marginBottom: '10px' }}>
              <div>
                <h2 className="section-heading">Tiếp tục bài học gần nhất</h2>
                <p className="page-subtitle">
                  {lastLesson.moduleCode}: {lastLesson.moduleTitle}
                </p>
              </div>
              <span className="badge">{lastLesson.level}</span>
            </div>
            <div style={{ fontWeight: 600, marginBottom: '12px' }}>
              {lastLesson.title}
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('english-foundation', lastLesson.id)}
            >
              Mở bài học này
            </button>
          </div>

          {/* Needs Attention */}
          <div className="card" style={{ marginBottom: 0 }}>
            <h2 className="section-heading" style={{ marginBottom: '12px' }}>
              Điểm cần chú ý (Needs Attention)
            </h2>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '14px',
              }}
            >
              <div className="notice-box warning">
                <strong>Từ vựng đến hạn ôn:</strong> Hiện có{' '}
                <strong>{dueVocabCount}</strong> từ cần ôn lại theo lịch SRS.
              </div>
              <div className="notice-box info">
                <strong>Trọng tâm cải thiện theo hồ sơ:</strong>{' '}
                {profile.weaknesses.join(', ')}.
              </div>
              {unresolvedErrors > 0 && (
                <div className="notice-box danger">
                  <strong>Lỗi đang lưu trong Error Bank:</strong>{' '}
                  {unresolvedErrors} lỗi cần rà soát.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* C. Learning Overview (Honest Metrics - No Fake IELTS Bands) */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="section-heading">
              Tổng quan năng lực (Learning Overview)
            </h2>
            <p className="page-subtitle">
              Hệ thống chỉ hiển thị Estimated Band khi có dữ liệu đánh giá thực
              tế, không gán điểm giả.
            </p>
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: '14px' }}>
          <div className="notice-box info">
            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              OVERALL ESTIMATED BAND
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--primary-dark)',
                marginTop: '4px',
              }}
            >
              {overallEstimated}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Mục tiêu: Band {profile.targetOverallBand.toFixed(1)}
            </div>
          </div>
          <div className="notice-box success">
            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              FOUNDATION KNOWLEDGE
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--success)',
                marginTop: '4px',
              }}
            >
              {foundationPct}% Mastered
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {masteredLessons}/{FOUNDATION_LESSONS.length} bài đạt ≥80% kiểm
              tra
            </div>
          </div>
          <div className="notice-box">
            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              SỔ TAY CÁ NHÂN
            </div>
            <div
              style={{ fontSize: '20px', fontWeight: 700, marginTop: '4px' }}
            >
              {state.vocabulary.length} từ • {state.grammarNotebook.length} ngữ
              pháp
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Lưu bền vững trong IndexedDB
            </div>
          </div>
        </div>

        <div className="grid-4">
          {(['reading', 'listening', 'writing', 'speaking'] as const).map(
            (sk) => (
              <div
                key={sk}
                style={{
                  padding: '12px',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                }}
              >
                <div
                  style={{
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                  }}
                >
                  {sk}
                </div>
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    marginTop: '4px',
                  }}
                >
                  {getLatestSkillBand(sk)}
                </div>
                <div
                  style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
                >
                  Mục tiêu: {profile.skillTargets[sk].toFixed(1)}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
