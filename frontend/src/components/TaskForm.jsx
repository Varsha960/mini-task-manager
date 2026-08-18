import { Edit3, Plus, X } from "lucide-react";

export default function TaskForm({ form, setForm, members = [], isAdmin, editingTask, saving, onCancel, onSubmit }) {
  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <section className="form-panel">
      <div className="panel-heading compact">
        <div>
          <p className="eyebrow">Task details</p>
          <h3>{editingTask ? "Edit task" : "Create task"}</h3>
        </div>
      </div>

      <form className="stack" onSubmit={onSubmit}>
        <label>
          Title
          <input
            name="title"
            value={form.title}
            onChange={updateField}
            placeholder="What needs to be done?"
            maxLength={120}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={updateField}
            placeholder="Add context, owner notes, or next steps"
            rows="5"
            maxLength={1000}
          />
        </label>

        <label>
          Status
          <select name="status" value={form.status} onChange={updateField}>
            <option value="todo">To Do</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        {isAdmin && <label>
          Assign to
          <select name="assignedTo" value={form.assignedTo} onChange={updateField}>
            <option value="">Assign to me</option>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name} · {member.role}</option>)}
          </select>
        </label>}

        {isAdmin && <div className="schedule-fields">
          <label>
            Start date
            <input name="startDate" type="date" value={form.startDate} onChange={updateField} />
          </label>
          <label>
            End date
            <input name="endDate" type="date" min={form.startDate || undefined} value={form.endDate} onChange={updateField} />
          </label>
        </div>}

        <div className="form-actions">
          {editingTask && (
            <button className="ghost-button icon-button" type="button" onClick={onCancel}>
              <X size={17} aria-hidden="true" />
              Cancel
            </button>
          )}
          <button className="primary-button icon-button" disabled={saving} type="submit">
            {editingTask ? <Edit3 size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
            {saving ? "Saving..." : editingTask ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </section>
  );
}
