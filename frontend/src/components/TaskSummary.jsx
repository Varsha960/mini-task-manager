import { CheckCircle2, Clock3, ListTodo, TimerReset } from "lucide-react";

export default function TaskSummary({ isAdmin, analytics, summary, visibleTotal, completionRate }) {
  const cards = [
    { label: "To Do", value: summary.todo, icon: <ListTodo size={20} />, className: "todo-icon" },
    { label: "Pending", value: isAdmin ? analytics?.pending ?? 0 : summary.pending, icon: <Clock3 size={20} />, className: "pending-icon" },
    { label: "In progress", value: summary["in-progress"], icon: <TimerReset size={20} />, className: "progress-icon" },
    { label: "Completed", value: isAdmin ? analytics?.completed ?? 0 : summary.completed, icon: <CheckCircle2 size={20} />, className: "completed-icon" }
  ];

  return (
    <section className="summary-grid" aria-label="Task summary">
      <div className="summary-card summary-total">
        <div className="summary-icon" aria-hidden="true"><ListTodo size={20} /></div>
        <span>Total visible</span>
        <strong>{isAdmin ? analytics?.total ?? 0 : visibleTotal}</strong>
        <small>{isAdmin ? "team tasks" : `${completionRate}% complete`}</small>
      </div>
      {cards.map((card) => (
        <div className="summary-card" key={card.label}>
          <div className={`summary-icon ${card.className}`} aria-hidden="true">{card.icon}</div>
          <span>{card.label}</span>
          <strong>{card.value}</strong>
        </div>
      ))}
      {isAdmin && (
        <div className="summary-card">
          <div className="summary-icon pending-icon" aria-hidden="true"><TimerReset size={20} /></div>
          <span>Overdue</span>
          <strong>{analytics?.overdue ?? 0}</strong>
        </div>
      )}
    </section>
  );
}
