
import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import api from '../../services/api';

const UserDashboard = () => {
  const context = useOutletContext() || {};
  const user = context.user;

  const [owner, setOwner] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'Welcome to Your Portal';

    if (desc) {
      desc.textContent =
        'Manage your pets, book services, and keep track of appointments.';
    }

    let cancelled = false;

    const loadData = async () => {
      setLoading(true);
      setLoadError('');

      try {
        if (!user?.email) {
          setOwner(null);
          setRecentBookings([]);
          return;
        }

        const [ownerResponse, bookingResponse] = await Promise.all([
          api.get('/owners'),
          api.get('/bookings'),
        ]);

        const owners = Array.isArray(ownerResponse.data)
          ? ownerResponse.data
          : ownerResponse.data?.data ?? [];

        const currentOwner =
          owners.find(
            (item) =>
              user?.id != null &&
              Number(item.user_id ?? item.userId) === Number(user.id)
          ) ||
          owners.find(
            (item) =>
              item.email?.toLowerCase() === user.email.toLowerCase()
          ) ||
          null;

        const bookings = Array.isArray(bookingResponse.data)
          ? bookingResponse.data
          : bookingResponse.data?.data ?? [];

        // Laravel already restricts regular users to their own bookings.
        const sortedBookings = [...bookings].sort((a, b) => {
          const dateA = new Date(
            `${String(a.date || '').slice(0, 10)}T${a.time || '00:00:00'}`
          ).getTime();

          const dateB = new Date(
            `${String(b.date || '').slice(0, 10)}T${b.time || '00:00:00'}`
          ).getTime();

          return dateB - dateA;
        });

        if (!cancelled) {
          setOwner(currentOwner);
          setRecentBookings(sortedBookings.slice(0, 5));
        }
      } catch (error) {
        console.error(
          'Failed to load dashboard data:',
          error.response?.data || error
        );

        if (!cancelled) {
          setOwner(null);
          setRecentBookings([]);
          setLoadError(
            error.response?.data?.message ||
              'Could not load bookings. Please check that you are signed in and the backend is running.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.email]);

  const formatDate = (value) => {
    if (!value) return '-';

    const dateString = String(value).slice(0, 10);
    const date = new Date(`${dateString}T00:00:00`);

    return Number.isNaN(date.getTime())
      ? dateString
      : date.toLocaleDateString();
  };

  const formatTime = (value) => {
    if (!value) return '';

    const [hours, minutes] = String(value).split(':');
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
  };

  return (
    <>
      <section className="dashboard-actions">
        <Link to="/user/bookings" className="btn-primary">
          <i className="fas fa-calendar-plus"></i> Book a New Appointment
        </Link>
      </section>

      <div className="dashboard-main-grid user-dashboard-grid">
        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Recent Booking History</h2>

            <Link
              to="/user/bookings"
              style={{
                fontSize: '14px',
                color: 'var(--primary)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              View All
            </Link>
          </div>

          {loadError && (
            <p
              role="alert"
              style={{
                padding: '12px 20px',
                color: '#b42318',
              }}
            >
              {loadError}
            </p>
          )}

          <div
            className="table-responsive"
            style={{ maxHeight: '400px', overflowY: 'auto' }}
          >
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center' }}>
                      Loading bookings...
                    </td>
                  </tr>
                ) : !owner ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center' }}>
                      Please update your profile to see bookings.
                    </td>
                  </tr>
                ) : recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center' }}>
                      No bookings yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => {
                    const status = String(
                      booking.status || 'Pending'
                    ).trim();

                    const badgeClass = {
                      pending: 'badge-pending',
                      confirmed: 'badge-confirmed',
                      completed: 'badge-completed',
                      cancelled: 'badge-cancelled',
                    }[status.toLowerCase()] || 'badge-pending';

                    return (
                      <tr key={booking.id}>
                        <td>
                          <strong>{booking.service || 'Appointment'}</strong>
                        </td>

                        <td>
                          {formatDate(booking.date)}
                          <br />
                          <small>{formatTime(booking.time)}</small>
                        </td>

                        <td>
                          <span className={`badge ${badgeClass}`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Profile Summary</h2>

            <Link
              to="/user/profile"
              style={{
                fontSize: '14px',
                color: 'var(--primary)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Update Profile
            </Link>
          </div>

          <div
            style={{
              padding: '20px',
              backgroundColor: 'var(--bg-light)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <p style={{ marginBottom: '10px' }}>
              <strong>Name:</strong>{' '}
              <span>
                {user?.name || user?.displayName || 'Not provided'}
              </span>
            </p>

            <p style={{ marginBottom: '10px' }}>
              <strong>Email:</strong>{' '}
              <span>{user?.email || 'Not provided'}</span>
            </p>

            <p style={{ marginBottom: '10px' }}>
              <strong>Phone:</strong>{' '}
              <span>{owner?.phone || 'Not provided'}</span>
            </p>
          </div>
        </section>
      </div>
    </>
  );
};

export default UserDashboard;
