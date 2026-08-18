import { ListTodo, LogOut, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import MemberInvite from "../components/MemberInvite";
import UserManager from "../components/UserManager";
import NotificationBell from "../components/NotificationBell";
import { useAuth } from "../context/AuthContext";
import { useDebounce } from "../hooks/useDebounce";
import TaskSummary from "../components/TaskSummary";
import TeamProductivity from "../components/TeamProductivity";

const emptyForm = { title: "", description: "", status: "pending", assignedTo: "", startDate: "", endDate: "" };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const isAdmin = user.role === "ADMIN";
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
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
      { todo: 0, pending: 0, "in-progress": 0, completed: 0 }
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

  async function fetchMembers() {
    try {
      const { data } = await api.get("/users");
      setMembers(data.members);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load team members");
    }
  }

  async function fetchAnalytics() {
    try {
      const { data } = await api.get("/tasks/analytics");
      setAnalytics(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load team analytics");
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [status, debouncedSearch, page]);

  useEffect(() => {
    if (isAdmin) fetchMembers();
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) fetchAnalytics();
    else setAnalytics(null);
  }, [isAdmin]);

  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch]);

  function startEdit(task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      assignedTo: task.assignedTo?._id || task.assignedTo?.id || "",
      startDate: task.startDate ? task.startDate.slice(0, 10) : "",
      endDate: task.endDate ? task.endDate.slice(0, 10) : ""
    });
  }

  function resetForm() {
    setEditingTask(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError("End date cannot be before start date");
      return;
    }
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

  async function updateCollaboration(task, updates) {
    try {
      await api.patch(`/tasks/${task._id}`, updates);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task collaboration");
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
            <p className="eyebrow">{isAdmin ? "Admin workspace" : "My workspace"}</p>
            <h2>{isAdmin ? "Team task management" : "My assigned tasks"}</h2>
          </div>
        </div>
        <div className="user-actions">
          {isAdmin && <MemberInvite
            onMemberAdded={(member) => setMembers((current) => [...current, member].sort((a, b) => a.name.localeCompare(b.name)))}
          />}
          <button className="user-badge user-button" type="button" aria-label={`Signed in as ${user.name}`}>
            {user.name} · {isAdmin ? "Admin" : "User"}
          </button>
          <NotificationBell />
          <button className="ghost-button icon-button" onClick={logout} type="button">
            <LogOut size={17} aria-hidden="true" />
            Logout
          </button>
        </div>
      </header>

      <TaskSummary isAdmin={isAdmin} analytics={analytics} summary={summary} visibleTotal={visibleTotal} completionRate={completionRate} />

      <section className={`workspace-grid ${isAdmin ? "admin-workspace" : "user-workspace"}`}>
        {isAdmin && <div className="task-sidebar">
          <TaskForm
            form={form}
            setForm={setForm}
            members={members}
            isAdmin={isAdmin}
            editingTask={editingTask}
            saving={saving}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
          <UserManager
            members={members}
            onMemberUpdated={(updatedMember) =>
              setMembers((current) => current.map((member) => member.id === updatedMember.id ? updatedMember : member))
            }
          />
          <TeamProductivity productivity={analytics?.productivity} />
        </div>}

        <section className="task-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Task queue</p>
              <h3>Current work</h3>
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
              <option value="todo">To Do</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}

          <TaskList
            tasks={tasks}
            loading={loading}
            canManage={isAdmin}
            onEdit={startEdit}
            onDelete={handleDelete}
            onStatusChange={quickStatus}
            onCollaborate={updateCollaboration}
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
