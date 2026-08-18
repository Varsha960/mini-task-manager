import { UserPlus } from "lucide-react";
import { useState } from "react";
import api from "../api/client";

export default function MemberInvite({ onMemberAdded }) {
  const [form, setForm] = useState({ name: "", email: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitInvite(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const { data } = await api.post("/users", form);
      onMemberAdded(data.member);
      setForm({ name: "", email: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not invite team member");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="member-invite">
      <summary><UserPlus size={16} aria-hidden="true" /> Invite team member</summary>
      <form onSubmit={submitInvite} className="invite-form">
        <div className="invite-form-heading">
          <strong>Invite team member</strong>
          <button
            type="button"
            className="invite-close"
            onClick={(event) => { event.currentTarget.closest("details").open = false; }}
            aria-label="Close invite form"
          >
            Close
          </button>
        </div>
        <input name="name" value={form.name} onChange={updateField} placeholder="Member name" required />
        <input name="email" type="email" value={form.email} onChange={updateField} placeholder="Member email" required />
        {error && <small className="error-message">{error}</small>}
        <button className="ghost-button" disabled={saving} type="submit">{saving ? "Adding..." : "Add member"}</button>
      </form>
    </details>
  );
}
