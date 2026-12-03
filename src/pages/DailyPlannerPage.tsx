import React, { useState } from 'react';
import { ArrowUp, ArrowDown, RefreshCw, Plus } from 'lucide-react';
import type {
  AppDatabaseState,
  DailyPlanRecord,
  DailyTask,
  NavRouteId,
} from '../types';

interface DailyPlannerPageProps {
  state: AppDatabaseState;
  todayPlan: DailyPlanRecord;
  onUpdatePlan: (plan: DailyPlanRecord) => void;
  onRegeneratePlan: () => void;
  onNavigate: (route: NavRouteId, lessonId?: string) => void;
}

export const DailyPlannerPage: React.FC<DailyPlannerPageProps> = ({
  state,
  todayPlan,
  onUpdatePlan,
  onRegeneratePlan,
  onNavigate,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newMins, setNewMins] = useState(20);

  const totalPlanned = todayPlan.tasks.reduce(
    (s, t) => s + t.estimatedMinutes,
    0
  );
  const completedCount = todayPlan.tasks.filter(
    (t) => t.status === 'completed'
  ).length;

  const updateTask = (taskId: string, patch: Partial<DailyTask>) => {
    onUpdatePlan({
      ...todayPlan,
      updatedAt: new Date().toISOString(),
      tasks: todayPlan.tasks.map((t) =>
        t.id === taskId ? { ...t, ...patch } : t
      ),
    });
  };

  const moveTask = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= todayPlan.tasks.length) return;
    const copy = [...todayPlan.tasks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onUpdatePlan({
      ...todayPlan,
      updatedAt: new Date().toISOString(),
      tasks: copy,
    });
  };

  const handleSkip = (task: DailyTask) => {
    const reason = window.prompt(
      'Lý do bỏ qua nhiệm vụ này (ví dụ: Bận đột xuất / Đã nắm vững):',
      'Không đủ thời gian hôm nay'
    );
    if (reason === null) return;
    updateTask(task.id, {
      status: 'skipped',
      skipReason: reason || 'Người học chọn bỏ qua',
    });
  };

  const handleAddManualTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const task: DailyTask = {
      id: `manual_${Date.now()}`,
      title: newTitle.trim(),
      category: 'core_learning',
      relatedSkill: 'foundation',
      estimatedMinutes: Math.max(5, newMins),
      actualMinutes: 0,
      priority: 'normal',
      reasonRecommended: 'Nhiệm vụ do người học tự thêm vào kế hoạch hôm nay.',
      targetRoute: 'english-foundation',
      status: 'pending',
    };
    onUpdatePlan({
      ...todayPlan,
      updatedAt: new Date().toISOString(),
      tasks: [...todayPlan.tasks, task],
    });
    setNewTitle('');
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="page-title">
              Kế hoạch học tập hằng ngày ({todayPlan.dateKey})
            </h1>
            <p className="page-subtitle">
              Quỹ thời gian cấu hình:{' '}
              <strong>{state.profile.dailyStudyMinutes} phút</strong> • Tổng dự
              kiến hôm nay: <strong>{totalPlanned} phút</strong> • Hoàn thành:{' '}
              <strong>
                {completedCount}/{todayPlan.tasks.length}
              </strong>
            </p>
          </div>
          <button className="btn btn-sm" onClick={onRegeneratePlan}>
            <RefreshCw size={14} /> Tạo lại kế hoạch tự động
          </button>
        </div>

        <div className="notice-box info">
          <strong>Nguyên tắc sắp xếp:</strong> Mỗi nhiệm vụ đều giải thích rõ lý
          do được đề xuất. Nếu hôm nay bạn bỏ lỡ một bài, hệ thống{' '}
          <strong>không dồn ép toàn bộ sang ngày mai</strong> gây quá tải mà sẽ
          tự cân đối lại theo mức độ ưu tiên thực tế.
        </div>
      </div>

      {todayPlan.tasks.map((task, idx) => (
        <div
          key={task.id}
          className="card"
          style={{
            marginBottom: '14px',
            opacity: task.status === 'skipped' ? 0.65 : 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div
                style={{
                  display: 'flex',
                  gap: '6px',
                  flexWrap: 'wrap',
                  marginBottom: '6px',
                }}
              >
                <span
                  className={`badge ${
                    task.priority === 'high'
                      ? 'badge-danger'
                      : task.priority === 'medium'
                      ? 'badge-warning'
                      : 'badge-neutral'
                  }`}
                >
                  Ưu tiên: {task.priority}
                </span>
                <span className="badge badge-neutral">{task.relatedSkill}</span>
                <span className="badge badge-neutral">
                  {task.estimatedMinutes} phút
                </span>
                {task.status === 'completed' && (
                  <span className="badge badge-success">
                    Hoàn thành ({task.actualMinutes || task.estimatedMinutes}p)
                  </span>
                )}
                {task.status === 'rescheduled' && (
                  <span className="badge badge-warning">Đã hoãn</span>
                )}
                {task.status === 'skipped' && (
                  <span className="badge badge-neutral">Đã bỏ qua</span>
                )}
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                {task.title}
              </h3>
              <p
                style={{
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                  marginTop: '4px',
                }}
              >
                <strong>Lý do đề xuất:</strong> {task.reasonRecommended}
              </p>
              {task.skipReason && (
                <div
                  style={{
                    fontSize: '12.5px',
                    color: 'var(--danger)',
                    marginTop: '4px',
                  }}
                >
                  Lý do bỏ qua: {task.skipReason}
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <button
                className="btn btn-sm"
                onClick={() => moveTask(idx, -1)}
                disabled={idx === 0}
                title="Lên"
              >
                <ArrowUp size={14} />
              </button>
              <button
                className="btn btn-sm"
                onClick={() => moveTask(idx, 1)}
                disabled={idx === todayPlan.tasks.length - 1}
                title="Xuống"
              >
                <ArrowDown size={14} />
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() =>
                  onNavigate(task.targetRoute, task.targetLessonId)
                }
              >
                Mở học
              </button>
              {task.status !== 'completed' && (
                <button
                  className="btn btn-success btn-sm"
                  onClick={() =>
                    updateTask(task.id, {
                      status: 'completed',
                      actualMinutes: task.estimatedMinutes,
                    })
                  }
                >
                  Hoàn thành
                </button>
              )}
              {task.status === 'pending' && (
                <>
                  <button
                    className="btn btn-sm"
                    onClick={() =>
                      updateTask(task.id, { status: 'rescheduled' })
                    }
                  >
                    Hoãn
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => handleSkip(task)}
                  >
                    Bỏ qua
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}

      <form onSubmit={handleAddManualTask} className="card">
        <h3 className="section-heading" style={{ marginBottom: '10px' }}>
          Thêm nhiệm vụ tự chọn vào hôm nay
        </h3>
        <div className="grid-3" style={{ alignItems: 'end' }}>
          <div>
            <label className="field-label">Tên nhiệm vụ</label>
            <input
              className="input"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="VD: Ôn lại 10 câu ví dụ Module 5"
            />
          </div>
          <div>
            <label className="field-label">Thời lượng (phút)</label>
            <input
              type="number"
              className="input"
              min={5}
              max={180}
              value={newMins}
              onChange={(e) => setNewMins(Number(e.target.value))}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> Thêm nhiệm vụ
          </button>
        </div>
      </form>
    </div>
  );
};
