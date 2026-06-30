import { CheckCircle2, Clock3, ListTodo, LogOut, Search, TimerReset } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import { useAuth } from "../context/AuthContext";
import { useDebounce } from "../hooks/useDebounce";

const emptyForm = { title: "", description: "", status: "pending" };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingTask, setEditingTask] = useState(null);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const debouncedSearch = useDebounce(search);

  const summary = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        acc[task.status] += 1;
        return acc;
      },
      { pending: 0, "in-progress": 0, completed: 0 }
    );
  }, [tasks]);

  const visibleTotal = tasks.length;
  const completionRate = visibleTotal ? Math.round((summary.completed / visibleTotal) * 100) : 0;

  async function fetchTasks() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/tasks", {
        params: { status, search: debouncedSearch, page, limit: 5 }
      });
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [status, debouncedSearch, page]);

  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch]);

  function startEdit(task) {
    setEditingTask(task);
    setForm({ title: task.title, description: task.description || "", status: task.status });
  }

  function resetForm() {
    setEditingTask(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask._id}`, form);
      } else {
        await api.post("/tasks", form);
      }

      resetForm();
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(taskId) {
    setError("");

    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  }

  async function quickStatus(task, nextStatus) {
    try {
      await api.patch(`/tasks/${task._id}`, { status: nextStatus });
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-copy">
          <div className="app-mark" aria-hidden="true">
            <ListTodo size={24} />
          </div>
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Task Management</h1>
          </div>
        </div>
        <div className="user-actions">
          <span className="user-badge">{user.name}</span>
          <button className="ghost-button icon-button" onClick={logout} type="button">
            <LogOut size={17} aria-hidden="true" />
            Logout
          </button>
        </div>
      </header>

      <section className="summary-grid" aria-label="Task summary">
        <div className="summary-card summary-total">
          <div className="summary-icon" aria-hidden="true">
            <ListTodo size={20} />
          </div>
          <span>Total visible</span>
          <strong>{visibleTotal}</strong>
          <small>{completionRate}% complete</small>
        </div>
        <div className="summary-card">
          <div className="summary-icon pending-icon" aria-hidden="true">
            <Clock3 size={20} />
          </div>
          <span>Pending</span>
          <strong>{summary.pending}</strong>
        </div>
        <div className="summary-card">
          <div className="summary-icon progress-icon" aria-hidden="true">
            <TimerReset size={20} />
          </div>
          <span>In progress</span>
          <strong>{summary["in-progress"]}</strong>
        </div>
        <div className="summary-card">
          <div className="summary-icon completed-icon" aria-hidden="true">
            <CheckCircle2 size={20} />
          </div>
          <span>Completed</span>
          <strong>{summary.completed}</strong>
        </div>
      </section>

      <section className="workspace-grid">
        <TaskForm
          form={form}
          setForm={setForm}
          editingTask={editingTask}
          saving={saving}
          onCancel={resetForm}
          onSubmit={handleSubmit}
        />

        <section className="task-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Task queue</p>
              <h2>Current work</h2>
            </div>
            <span className="result-count">{pagination.total} tasks</span>
          </div>

          <div className="task-toolbar">
            <div className="search-field">
              <Search size={18} aria-hidden="true" />
              <input
                className="search-input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by title or description"
              />
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
              <option value="all">All status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}

          <TaskList
            tasks={tasks}
            loading={loading}
            onEdit={startEdit}
            onDelete={handleDelete}
            onStatusChange={quickStatus}
          />
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} type="button">
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}