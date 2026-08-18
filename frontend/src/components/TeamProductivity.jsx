import { CheckCircle2 } from "lucide-react";

export default function TeamProductivity({ productivity = [] }) {
  return (
    <section className="member-manager">
      <div className="member-manager-heading"><CheckCircle2 size={17} aria-hidden="true" /><strong>Team productivity</strong></div>
      {productivity.length ? productivity.map((entry) => (
        <div className="member-row" key={entry.name}>
          <span><b>{entry.name}</b><small>{entry.completed} completed of {entry.total}</small></span>
        </div>
      )) : <small>No assigned work yet.</small>}
    </section>
  );
}
