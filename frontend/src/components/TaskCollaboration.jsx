import { Link2, MessageSquare } from "lucide-react";
import { useState } from "react";

export default function TaskCollaboration({ task, onUpdate, readOnly = false }) {
  const [comment, setComment] = useState("");
  const [attachment, setAttachment] = useState({ name: "", url: "" });

  async function addComment(event) {
    event.preventDefault();
    if (!comment.trim()) return;
    await onUpdate(task, { comment });
    setComment("");
  }

  async function addAttachment(event) {
    event.preventDefault();
    if (!attachment.name.trim() || !attachment.url.trim()) return;
    await onUpdate(task, { attachment });
    setAttachment({ name: "", url: "" });
  }

  return (
    <div className="task-collaboration">
      {!readOnly && <>
        <form onSubmit={addComment}><MessageSquare size={15} aria-hidden="true" /><input value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a comment" /><button type="submit">Post</button></form>
        <form onSubmit={addAttachment}><Link2 size={15} aria-hidden="true" /><input value={attachment.name} onChange={(event) => setAttachment((current) => ({ ...current, name: event.target.value }))} placeholder="Attachment name" /><input value={attachment.url} onChange={(event) => setAttachment((current) => ({ ...current, url: event.target.value }))} placeholder="Attachment URL" /><button type="submit">Attach</button></form>
      </>}
      {task.comments?.slice(-2).map((item) => <small key={item._id}><b>{item.author?.name || "You"}:</b> {item.body}</small>)}
      {task.attachments?.slice(-2).map((item) => <small key={item._id}><Link2 size={12} aria-hidden="true" /> <a href={item.url} target="_blank" rel="noreferrer">{item.name}</a></small>)}
    </div>
  );
}
