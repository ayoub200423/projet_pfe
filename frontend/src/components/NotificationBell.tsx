import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { notificationApi } from '../api/client';
import type { Notification } from '../types';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  const fetchNotifications = async () => {
    const { data } = await notificationApi.list();
    setNotifications(data.data);
    setUnread(data.unread_count);
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markAllRead = async () => {
    await notificationApi.markAllRead();
    fetchNotifications();
  };

  return (
    <div className="notification-bell">
      <button className="btn-icon bell-btn" onClick={() => setOpen(!open)}>
        <Bell size={22} />
        {unread > 0 && <span className="bell-badge">{unread}</span>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="notification-dropdown"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="notification-header">
              <h4>Notifications</h4>
              {unread > 0 && <button onClick={markAllRead} className="link-btn">Mark all read</button>}
            </div>
            {notifications.length === 0 ? (
              <p className="notification-empty">No notifications yet</p>
            ) : (
              notifications.slice(0, 8).map((n) => (
                <motion.div
                  key={n.id}
                  className={`notification-item ${n.is_read ? '' : 'unread'}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <strong>{n.title}</strong>
                  <p>{n.message}</p>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
