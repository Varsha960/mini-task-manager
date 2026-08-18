import { Bell, Check } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/client";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unread: 0 });

  async function loadNotifications() {
    try {
      const response = await api.get("/notifications");
      setData(response.data);
    } catch { /* Notifications should not block the dashboard. */ }
  }

  useEffect(() => {
    loadNotifications();
    const refresh = window.setInterval(loadNotifications, 30000);
    return () => window.clearInterval(refresh);
  }, []);

  async function markRead(notification) {
    if (notification.readAt) return;
    await api.patch(`/notifications/${notification._id}/read`);
    setData((current) => ({
      unread: Math.max(0, current.unread - 1),
      notifications: current.notifications.map((item) => item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item)
    }));
  }

  return <div className="notification-center">
    <button className="notification-button" onClick={() => setOpen((current) => !current)} type="button" aria-label="Notifications"><Bell size={18} aria-hidden="true" />{data.unread > 0 && <span>{data.unread}</span>}</button>
    {open && <div className="notification-panel">
      <div className="notification-heading"><strong>Notifications</strong><button onClick={() => setOpen(false)} type="button"><Check size={14} />Close</button></div>
      {!data.notifications.length && <p className="notification-empty">You’re all caught up.</p>}
      {data.notifications.map((notification) => <button className={`notification-item ${notification.readAt ? "read" : ""}`} key={notification._id} onClick={() => markRead(notification)} type="button"><b>{notification.message}</b><small>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(notification.createdAt))}</small></button>)}
    </div>}
  </div>;
}
