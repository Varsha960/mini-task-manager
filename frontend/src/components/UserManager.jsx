import { Shield, UserCog } from "lucide-react";
import api from "../api/client";

export default function UserManager({ members, onMemberUpdated }) {
  async function updateMember(member, updates) {
    try {
      const { data } = await api.patch(`/users/${member.id}`, updates);
      onMemberUpdated(data.member);
    } catch {
      // The dashboard-wide error state is reserved for task operations.
    }
  }

  return (
    <section className="member-manager">
      <div className="member-manager-heading"><UserCog size={17} aria-hidden="true" /><strong>Team members</strong></div>
      {members.map((member) => (
        <div className="member-row" key={member.id}>
          <span><b>{member.name}</b><small>{member.email}</small></span>
          <select value={member.role} onChange={(event) => updateMember(member, { role: event.target.value })} aria-label={`Role for ${member.name}`}>
            <option value="NORMAL_USER">User</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button className="ghost-button" onClick={() => updateMember(member, { isActive: !member.isActive })} type="button">
            <Shield size={14} aria-hidden="true" />{member.isActive ? "Deactivate" : "Activate"}
          </button>
        </div>
      ))}
    </section>
  );
}
