import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const UserNotifications = () => {
  const { user } = useOutletContext();
  useDashboardPageHeader('Notifications', 'Stay up to date with appointment reminders, orders, and clinic announcements.');

  const [notifications, setNotifications] = useState([]);
  const [filterMode, setFilterMode] = useState('all');

  const loadNotifications = () => {
    const all = DashboardStore.notifications.getAll();
    const mine = all.filter((n) => n.userId === 'all' || n.userId?.toLowerCase() === user.email?.toLowerCase());
    setNotifications(mine);
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const handleToggleRead = (notif) => {
    DashboardStore.notifications.update(notif.id, { read: !notif.read });
    loadNotifications();
  };

  const handleMarkAllRead = () => {
    notifications.forEach((n) => {
      if (!n.read) DashboardStore.notifications.update(n.id, { read: true });
    });
    loadNotifications();
  };

  const handleDelete = (id) => {
    DashboardStore.notifications.delete(id);
    loadNotifications();
  };

  const visible = notifications.filter((n) => (filterMode === 'unread' ? !n.read : true));
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={filterMode === 'all' ? 'btn-primary' : 'btn-outline'}
            style={{ padding: '10px 20px', fontSize: '14px' }}
            onClick={() => setFilterMode('all')}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            className={filterMode === 'unread' ? 'btn-primary' : 'btn-outline'}
            style={{ padding: '10px 20px', fontSize: '14px' }}
            onClick={() => setFilterMode('unread')}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <button
          type="button"
          className="btn-outline"
          style={{ padding: '10px 20px', fontSize: '14px' }}
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0}
        >
          <i className="fas fa-check-double"></i> Mark All Read
        </button>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <h2>Activity Feed</h2>
        </div>

        {visible.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>
            {filterMode === 'unread' ? 'You are all caught up—no unread notifications.' : 'No notifications available.'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {visible.map((notif) => (
              <div
                key={notif.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '18px 20px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-color)',
                  backgroundColor: notif.read ? '#ffffff' : 'rgba(118, 227, 212, 0.12)',
                  transition: 'var(--transition)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--primary)' }}>{notif.title}</strong>
                    {!notif.read && <span className="badge badge-confirmed">New</span>}
                    <small style={{ color: 'var(--text-muted)' }}>{notif.createdAt}</small>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>{notif.message}</p>
                </div>

                <div className="table-actions" style={{ flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn-icon view"
                    title={notif.read ? 'Mark as unread' : 'Mark as read'}
                    onClick={() => handleToggleRead(notif)}
                  >
                    <i className={`fas ${notif.read ? 'fa-envelope' : 'fa-check'}`}></i>
                  </button>
                  <button type="button" className="btn-icon delete" title="Dismiss" onClick={() => handleDelete(notif.id)}>
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default UserNotifications;
