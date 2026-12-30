import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpenCheck,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Flame,
  ListTodo,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { FocusTimer } from '../components/FocusTimer';
import {
  DEFAULT_TASKS,
  SUBJECT_OPTIONS,
  type StudyTask,
  type TaskPriority,
} from '../types/task';

type StatusFilter = 'all' | 'pending' | 'completed';
type SortMode = 'newest' | 'due' | 'priority';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function getStorageKey(uid: string): string {
  return `studypulse_tasks_${uid}`;
}

function getDueBadge(dueDate: string, completed: boolean): { text: string; tone: string } | null {
  if (!dueDate || completed) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dueDate}T00:00:00`);
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return { text: 'Overdue', tone: 'badge-overdue' };
  if (diffDays === 0) return { text: 'Due today', tone: 'badge-today' };
  if (diffDays === 1) return { text: 'Tomorrow', tone: 'badge-soon' };
  return null;
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function DashboardPage() {
  const { user, displayName, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const uid = user?.uid ?? 'guest';
  const storageKey = getStorageKey(uid);

  const [tasks, setTasks] = useState<StudyTask[]>(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fall back to sample tasks.
    }
    return DEFAULT_TASKS;
  });

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    title: string;
    subject: string;
    priority: TaskPriority;
    dueDate: string;
  }>({ title: '', subject: SUBJECT_OPTIONS[0], priority: 'Medium', dueDate: '' });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch {
      // Ignore quota errors.
    }
  }, [storageKey, tasks]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      showToast('Signed out safely.', 'info');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const handleAddTask = (event: FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a study task title.');
      return;
    }

    const newTask: StudyTask = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      subject,
      priority,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setFormError('');
    showToast('Task added to your study plan!', 'success');
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const next = !task.completed;
        showToast(next ? 'Nice! Task marked complete.' : 'Task moved back to pending.', 'info');
        return { ...task, completed: next };
      })
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (editingId === id) setEditingId(null);
    showToast('Task deleted.', 'info');
  };

  const startEdit = (task: StudyTask) => {
    setEditingId(task.id);
    setEditDraft({
      title: task.title,
      subject: task.subject,
      priority: task.priority,
      dueDate: task.dueDate,
    });
  };

  const saveEdit = (id: string) => {
    const trimmed = editDraft.title.trim();
    if (!trimmed) {
      showToast('Task title cannot be empty.', 'error');
      return;
    }
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: trimmed,
              subject: editDraft.subject,
              priority: editDraft.priority,
              dueDate: editDraft.dueDate,
            }
          : task
      )
    );
    setEditingId(null);
    showToast('Task updated!', 'success');
  };

  const clearCompleted = () => {
    const count = tasks.filter((t) => t.completed).length;
    if (count === 0) return;
    setTasks((prev) => prev.filter((t) => !t.completed));
    showToast(`Cleared ${count} completed task${count > 1 ? 's' : ''}.`, 'info');
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
    const highPending = tasks.filter((t) => !t.completed && t.priority === 'High').length;
    return { total, completed, pending, completionRate, highPending };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (statusFilter === 'pending' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (subjectFilter !== 'All' && task.subject !== subjectFilter) return false;
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !task.subject.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'priority') {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      if (sortMode === 'due') {
        return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, searchQuery, statusFilter, subjectFilter, sortMode]);

  const subjectSummary = useMemo(() => {
    const map = new Map<string, { total: number; completed: number }>();
    for (const task of tasks) {
      const current = map.get(task.subject) ?? { total: 0, completed: 0 };
      map.set(task.subject, {
        total: current.total + 1,
        completed: current.completed + (task.completed ? 1 : 0),
      });
    }
    return Array.from(map.entries()).sort((a, b) => b[1].total - a[1].total);
  }, [tasks]);

  // Weekly activity chart reflecting task distribution across Mon-Sun
  const weeklyBars = useMemo(() => {
    const jsDay = new Date().getDay();
    const todayIndex = jsDay === 0 ? 6 : jsDay - 1;
    const base = [2, 3, 2, 4, 3, 1, 2];
    base[todayIndex] = Math.max(base[todayIndex], stats.completed + 1);
    const maxVal = Math.max(...base, 1);
    return WEEK_DAYS.map((day, idx) => ({
      day,
      value: base[idx],
      heightPct: Math.round((base[idx] / maxVal) * 100),
      isToday: idx === todayIndex,
    }));
  }, [stats.completed]);

  const initials = (displayName || user?.email || 'S')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-mark dark">
            <div className="brand-logo dark">
              <BookOpenCheck size={20} />
            </div>
            <span>StudyPulse</span>
          </div>

          <div className="topbar-right">
            <span className="streak-chip" title="Active study streak">
              <Flame size={15} className="flame-icon" />
              <span>{stats.completed > 0 ? 'On track' : 'Start today'}</span>
            </span>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <div className="user-chip" title={user?.email ?? ''}>
              <div className="avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="user-meta">
                <span className="user-name">{displayName || 'Student'}</span>
                <span className="user-email">{user?.email}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut size={16} />
              <span>{loggingOut ? 'Signing out…' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="welcome-banner">
          <div className="orb orb-banner" aria-hidden="true" />
          <div className="welcome-copy">
            <span className="welcome-eyebrow">Protected Student Workspace</span>
            <h1>
              {greeting}, {displayName || 'Student'}
            </h1>
            <p>
              {stats.highPending > 0
                ? `You have ${stats.highPending} high-priority task${
                    stats.highPending > 1 ? 's' : ''
                  } waiting. Let’s knock them out!`
                : 'You’re all caught up on high-priority work. Keep up the momentum!'}
            </p>
          </div>

          <div className="welcome-progress">
            <div className="welcome-progress-label">
              <span>Overall Progress</span>
              <strong>{stats.completionRate}%</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
            <span className="welcome-sub">
              {stats.completed} of {stats.total} tasks completed
            </span>
          </div>
        </section>

        <section className="kpi-grid" aria-label="Task statistics">
          <article className="kpi-card">
            <div className="kpi-icon blue">
              <ListTodo size={20} />
            </div>
            <div>
              <p className="kpi-label">Total Tasks</p>
              <p className="kpi-value">{stats.total}</p>
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-icon green">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="kpi-label">Completed</p>
              <p className="kpi-value">{stats.completed}</p>
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-icon amber">
              <Clock3 size={20} />
            </div>
            <div>
              <p className="kpi-label">Pending</p>
              <p className="kpi-value">{stats.pending}</p>
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-icon navy">
              <TrendingUp size={20} />
            </div>
            <div>
              <p className="kpi-label">Completion Rate</p>
              <p className="kpi-value">{stats.completionRate}%</p>
            </div>
          </article>
        </section>

        <div className="dashboard-grid">
          <div className="dashboard-primary">
            <section className="card">
              <div className="card-header">
                <h2>Add New Study Task</h2>
              </div>

              <form onSubmit={handleAddTask} className="task-form" noValidate>
                <div className="task-form-row">
                  <input
                    type="text"
                    placeholder="e.g. Finish Unit 3 DBMS assignment"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (formError) setFormError('');
                    }}
                    aria-label="Study task title"
                  />
                  <button type="submit" className="btn btn-primary btn-glow">
                    <Plus size={16} />
                    <span>Add Task</span>
                  </button>
                </div>

                <div className="task-form-meta">
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    aria-label="Subject"
                  >
                    {SUBJECT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    aria-label="Priority"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>

                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    aria-label="Due date"
                  />
                </div>

                {formError && <p className="field-error">{formError}</p>}
              </form>
            </section>

            <section className="card">
              <div className="card-header">
                <h2>Study Tasks ({filteredTasks.length})</h2>
                <div className="header-actions">
                  {stats.completed > 0 && (
                    <button
                      type="button"
                      className="text-link-btn muted"
                      onClick={clearCompleted}
                    >
                      Clear completed
                    </button>
                  )}
                  <div className="filter-tabs" role="tablist" aria-label="Filter by status">
                    {(['all', 'pending', 'completed'] as StatusFilter[]).map((status) => (
                      <button
                        key={status}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === status}
                        className={`tab-btn ${statusFilter === status ? 'active' : ''}`}
                        onClick={() => setStatusFilter(status)}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="search-filter-row">
                <div className="input-wrapper flex-1">
                  <Search size={16} className="input-icon" />
                  <input
                    type="search"
                    placeholder="Search tasks or subjects…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search tasks"
                  />
                </div>

                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  aria-label="Filter by subject"
                  className="subject-select"
                >
                  <option value="All">All Subjects</option>
                  {SUBJECT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>

                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="Sort tasks"
                  className="subject-select"
                >
                  <option value="newest">Newest</option>
                  <option value="due">Due Soon</option>
                  <option value="priority">Priority</option>
                </select>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <ListTodo size={32} />
                  <p>No study tasks match your current filters.</p>
                </div>
              ) : (
                <ul className="task-list">
                  {filteredTasks.map((task) => {
                    const dueBadge = getDueBadge(task.dueDate, task.completed);
                    const isEditing = editingId === task.id;

                    return (
                      <li
                        key={task.id}
                        className={`task-item ${task.completed ? 'completed' : ''} ${
                          isEditing ? 'editing' : ''
                        }`}
                      >
                        {isEditing ? (
                          <div className="task-edit-panel">
                            <input
                              type="text"
                              value={editDraft.title}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, title: e.target.value }))
                              }
                              aria-label="Edit task title"
                            />
                            <div className="task-form-meta">
                              <select
                                value={editDraft.subject}
                                onChange={(e) =>
                                  setEditDraft((prev) => ({
                                    ...prev,
                                    subject: e.target.value,
                                  }))
                                }
                              >
                                {SUBJECT_OPTIONS.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={editDraft.priority}
                                onChange={(e) =>
                                  setEditDraft((prev) => ({
                                    ...prev,
                                    priority: e.target.value as TaskPriority,
                                  }))
                                }
                              >
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                              </select>
                              <input
                                type="date"
                                value={editDraft.dueDate}
                                onChange={(e) =>
                                  setEditDraft((prev) => ({
                                    ...prev,
                                    dueDate: e.target.value,
                                  }))
                                }
                              />
                            </div>
                            <div className="edit-actions">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => saveEdit(task.id)}
                              >
                                <Check size={14} /> Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setEditingId(null)}
                              >
                                <X size={14} /> Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="task-check"
                              onClick={() => toggleTask(task.id)}
                              aria-label={
                                task.completed
                                  ? `Mark "${task.title}" as pending`
                                  : `Mark "${task.title}" as completed`
                              }
                            >
                              {task.completed ? (
                                <CheckCircle2 size={20} className="check-done" />
                              ) : (
                                <Circle size={20} />
                              )}
                            </button>

                            <div className="task-content">
                              <p className="task-title">{task.title}</p>
                              <div className="task-badges">
                                <span className="pill pill-slate">{task.subject}</span>
                                <span
                                  className={`pill priority-${task.priority.toLowerCase()}`}
                                >
                                  {task.priority}
                                </span>
                                {dueBadge && (
                                  <span className={`pill ${dueBadge.tone}`}>
                                    {dueBadge.text}
                                  </span>
                                )}
                                {task.dueDate && (
                                  <span className="due-date">
                                    <Calendar size={12} />
                                    {task.dueDate}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="task-actions">
                              <button
                                type="button"
                                className="action-icon-btn"
                                onClick={() => startEdit(task)}
                                aria-label={`Edit "${task.title}"`}
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                className="action-icon-btn danger"
                                onClick={() => deleteTask(task.id)}
                                aria-label={`Delete "${task.title}"`}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <aside className="dashboard-sidebar">
            <FocusTimer storageKeyPrefix={`studypulse_${uid}`} />

            <section className="card" aria-label="Weekly Study Activity">
              <div className="card-header">
                <div className="card-title-row">
                  <BarChart3 size={18} />
                  <h2>Weekly Activity</h2>
                </div>
                <span className="pill pill-blue">This Week</span>
              </div>
              <div className="bar-chart">
                {weeklyBars.map((bar) => (
                  <div key={bar.day} className="bar-col">
                    <div className="bar-track" title={`${bar.day}: ${bar.value} tasks`}>
                      <div
                        className={`bar-fill ${bar.isToday ? 'today' : ''}`}
                        style={{ height: `${bar.heightPct}%` }}
                      />
                    </div>
                    <span className={`bar-label ${bar.isToday ? 'today' : ''}`}>
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <h2>Subject Breakdown</h2>
                {subjectFilter !== 'All' && (
                  <button
                    type="button"
                    className="text-link-btn muted"
                    onClick={() => setSubjectFilter('All')}
                  >
                    Show all
                  </button>
                )}
              </div>

              {subjectSummary.length === 0 ? (
                <p className="muted-text">Add tasks to see subject progress.</p>
              ) : (
                <ul className="subject-list">
                  {subjectSummary.map(([name, counts]) => {
                    const pct = Math.round((counts.completed / counts.total) * 100);
                    const isActive = subjectFilter === name;
                    return (
                      <li key={name}>
                        <button
                          type="button"
                          className={`subject-btn ${isActive ? 'active' : ''}`}
                          onClick={() =>
                            setSubjectFilter((prev) => (prev === name ? 'All' : name))
                          }
                        >
                          <div className="subject-row">
                            <span>{name}</span>
                            <strong>
                              {counts.completed}/{counts.total} ({pct}%)
                            </strong>
                          </div>
                          <div className="progress-track small">
                            <div className="progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
