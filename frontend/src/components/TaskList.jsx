import { CalendarDays, Pencil, Trash2 } from "lucide-react";

const statusOptions = ["pending", "in-progress", "completed"];

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

function formatStatus(status) {
  return status === "in-progress" ? "In progress" : status[0].toUpperCase() + status.slice(1);
}

export default function TaskList({ tasks, loading, onEdit, onDelete, onStatusChange }) {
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
              <span className={`status-dot status-${task.status}`} aria-hidden="true" />
              <div>
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
              </div>
            </div>
            <div className="task-meta">
              <span className={`status-pill status-${task.status}`}>{formatStatus(task.status)}</span>
              <time dateTime={task.createdAt}>
                <CalendarDays size={14} aria-hidden="true" />
                {formatDate(task.createdAt)}
              </time>
            </div>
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

            <div className="task-actions">
              <button className="ghost-button icon-button" onClick={() => onEdit(task)} type="button">
                <Pencil size={16} aria-hidden="true" />
                Edit
              </button>
              <button className="danger-button icon-button" onClick={() => onDelete(task._id)} type="button">
                <Trash2 size={16} aria-hidden="true" />
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}