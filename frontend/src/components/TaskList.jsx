import { CalendarDays, Pencil, Trash2, UserRound } from "lucide-react";
import TaskCollaboration from "./TaskCollaboration";

const statusOptions = ["todo", "pending", "in-progress", "completed", "overdue"];

function formatStatus(status) {
  if (status === "todo") return "To Do";
  if (status === "overdue") return "Overdue";
  return status === "in-progress" ? "In progress" : status[0].toUpperCase() + status.slice(1);
}

function scheduleStatus(task) {
  if (task.status === "completed") return "Completed";
  const now = new Date();
  if (task.startDate && now < new Date(task.startDate)) return "Upcoming";
  if (task.endDate && now > new Date(task.endDate)) return "Overdue";
  if (task.startDate && task.endDate) return "In progress";
  return formatStatus(task.status);
}

function formatDate(value) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

function duration(startDate, endDate) {
  if (!startDate || !endDate) return "Duration not set";
  const days = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000) + 1);
  return `${days} day${days === 1 ? "" : "s"}`;
}

export default function TaskList({ tasks, loading, canManage = true, onEdit, onDelete, onStatusChange, onCollaborate }) {
  if (loading) {
    return <div className="empty-state">Loading tasks...</div>;
  }

  if (!tasks.length) {
    return <div className="empty-state">No tasks match the current view.</div>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <article className="task-card" key={task._id}>
          <div className="task-main">
            <div className="task-content">
              <span className={`status-dot status-${scheduleStatus(task).toLowerCase().replace(" ", "-")}`} aria-hidden="true" />
              <div>
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
              </div>
            </div>
            <div className="task-meta">
              <span className={`status-pill status-${scheduleStatus(task).toLowerCase().replace(" ", "-")}`}>{scheduleStatus(task)}</span>
              <span className="assignee"><UserRound size={14} aria-hidden="true" />{task.assignedTo?.name || "Unassigned"}</span>
              <time dateTime={task.createdAt}>
                <CalendarDays size={14} aria-hidden="true" />
                {formatDate(task.createdAt)}
              </time>
            </div>
          </div>

          <div className="task-schedule">
            <span><b>Start</b>{formatDate(task.startDate)}</span>
            <span><b>End</b>{formatDate(task.endDate)}</span>
            <span><b>Duration</b>{duration(task.startDate, task.endDate)}</span>
          </div>

          <div className="task-footer">
            <label className="status-select-label">
              Move to
              <select value={task.status} onChange={(event) => onStatusChange(task, event.target.value)}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </label>

            {canManage && <div className="task-actions">
              <button className="ghost-button icon-button" onClick={() => onEdit(task)} type="button">
                <Pencil size={16} aria-hidden="true" />
                Edit
              </button>
              <button className="danger-button icon-button" onClick={() => onDelete(task._id)} type="button">
                <Trash2 size={16} aria-hidden="true" />
                Delete
              </button>
            </div>}
          </div>
          {canManage ? (task.comments?.length || task.attachments?.length) ? <TaskCollaboration task={task} readOnly /> : null : <TaskCollaboration task={task} onUpdate={onCollaborate} />}
        </article>
      ))}
    </div>
  );
}
