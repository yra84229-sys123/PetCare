
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_URL = 'http://127.0.0.1:8000/api';

const emptyStats = {
  totalPets: 0,
  totalOwners: 0,
  totalBookings: 0,
  totalUsers: 0,
  statusCounts: {
    Pending: 0,
    Confirmed: 0,
    Completed: 0,
    Cancelled: 0,
  },
  recentBookings: [],
};

const getCollection = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const normalizeStatus = (status) => {
  const value = String(status || '').toLowerCase();

  if (value === 'pending') return 'Pending';
  if (value === 'confirmed' || value === 'approved') return 'Confirmed';
  if (value === 'completed' || value === 'complete') return 'Completed';
  if (value === 'cancelled' || value === 'canceled') return 'Cancelled';

  return null;
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'System Overview';
    if (desc) {
      desc.textContent =
        'Welcome back to your administration command center.';
    }

    let cancelled = false;

    const fetchCollection = async (endpoint, token) => {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error(
          `Could not load ${endpoint}: HTTP ${response.status}`
        );
      }

      return getCollection(await response.json());
    };

    const loadData = async () => {
      setLoading(true);
      setError('');

      const token = sessionStorage.getItem('petcare_token');

      try {
        // Load core data from the Laravel API.
        const [pets, owners, users] = await Promise.all([
          fetchCollection('pets', token),
          fetchCollection('owners', token),
          fetchCollection('users', token),
        ]);

        // Bookings are optional until the Laravel booking API is available.
        let bookings = [];
        let bookingsAvailable = true;

        try {
          bookings = await fetchCollection('bookings', token);
        } catch (bookingError) {
          bookingsAvailable = false;
          console.warn(
            'Booking API is unavailable. Booking statistics cannot be loaded yet.',
            bookingError
          );
        }

        const statusCounts = {
          Pending: 0,
          Confirmed: 0,
          Completed: 0,
          Cancelled: 0,
        };

        const normalizedBookings = bookings.map((booking) => {
          const status = normalizeStatus(booking.status);

          if (status) {
            statusCounts[status] += 1;
          }

          const pet = booking.pet || {};
          const owner = booking.owner || {};
          const service = booking.service || {};

          return {
            id: booking.id,
            petName:
              booking.petName ||
              booking.pet_name ||
              pet.name ||
              booking.pet?.pet_name ||
              'Unknown Pet',
            ownerName:
              booking.ownerName ||
              booking.owner_name ||
              owner.name ||
              'Unknown Owner',
            service:
              typeof service === 'string'
                ? service
                : service.name || booking.service_name || 'General Care',
            date:
              booking.date ||
              booking.booking_date ||
              booking.appointment_date ||
              '',
            time:
              booking.time ||
              booking.booking_time ||
              booking.appointment_time ||
              '',
            status: status || booking.status || 'Pending',
            sortDate:
              booking.booking_date ||
              booking.appointment_date ||
              booking.date ||
              '',
          };
        });

        normalizedBookings.sort(
          (a, b) => new Date(b.sortDate) - new Date(a.sortDate)
        );

        if (!cancelled) {
          setStats({
            totalPets: pets.length,
            totalOwners: owners.length,
            totalBookings: bookings.length,
            totalUsers: users.filter(
              (user) =>
                String(user.status || '').toLowerCase() === 'active'
            ).length,
            statusCounts,
            recentBookings: normalizedBookings.slice(0, 5),
          });

          if (!bookingsAvailable) {
            setError(
              'Pets, owners, and users loaded. Booking statistics need a working Laravel bookings API.'
            );
          }
        }
      } catch (err) {
        console.error('Error loading admin dashboard:', err);

        if (!cancelled) {
          setError(
            `${err.message}. Check that Laravel is running and your API permissions are configured.`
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
  }, []);

  const total = stats.totalBookings;

  const reportItems = [
    {
      label: 'Pending Bookings',
      status: 'Pending',
      color: 'var(--color-pending)',
    },
    {
      label: 'Confirmed Bookings',
      status: 'Confirmed',
      color: 'var(--color-confirmed)',
    },
    {
      label: 'Completed Bookings',
      status: 'Completed',
      color: 'var(--color-completed)',
    },
    {
      label: 'Cancelled Bookings',
      status: 'Cancelled',
      color: 'var(--color-cancelled)',
    },
  ];

  const statCards = [
    {
      label: 'Total Pets',
      value: stats.totalPets,
      icon: 'fa-dog',
      color: 'blue',
      link: '/admin/pets',
    },
    {
      label: 'Total Owners',
      value: stats.totalOwners,
      icon: 'fa-users',
      color: 'green',
      link: '/admin/owners',
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      icon: 'fa-calendar-check',
      color: 'orange',
      link: '/admin/bookings',
    },
    {
      label: 'Active Users',
      value: stats.totalUsers,
      icon: 'fa-user-md',
      color: 'purple',
      link: '/admin/users',
    },
  ];

  return (
    <>
      {error && (
        <div
          role="alert"
          style={{
            padding: '16px 20px',
            marginBottom: '24px',
            borderRadius: '10px',
            background: '#fff7ed',
            color: '#9a3412',
            lineHeight: 1.6,
          }}
        >
          {error}
        </div>
      )}

      {/* Dashboard Statistics */}
      <section className="stats-grid">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.link}
            className="stat-card"
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            <div className={`stat-icon ${card.color}`}>
              <i className={`fas ${card.icon}`}></i>
            </div>

            <div className="stat-info">
              <h3>{loading ? '...' : card.value}</h3>
              <p>{card.label}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Booking Reports and Recent Appointments */}
      <div className="dashboard-main-grid admin-dashboard-grid">
        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Booking Reports</h2>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
            }}
          >
            {reportItems.map((item) => {
              const count = stats.statusCounts[item.status];
              const percentage =
                total > 0 ? (count / total) * 100 : 0;

              return (
                <div key={item.status}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '14px',
                      fontWeight: 600,
                      marginBottom: '6px',
                    }}
                  >
                    <span>{item.label}</span>
                    <span style={{ color: item.color }}>
                      {loading ? '...' : count}
                    </span>
                  </div>

                  <div
                    style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: 'var(--bg-light)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${percentage}%`,
                        height: '100%',
                        backgroundColor: item.color,
                        transition: 'var(--transition)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Recent Appointments</h2>

            <Link
              to="/admin/bookings"
              className="btn-primary"
              style={{ padding: '6px 16px', fontSize: '13px' }}
            >
              Manage All
            </Link>
          </div>

          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Pet</th>
                  <th>Owner</th>
                  <th>Service</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Loading dashboard data...
                    </td>
                  </tr>
                ) : stats.recentBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                      }}
                    >
                      No bookings available.
                    </td>
                  </tr>
                ) : (
                  stats.recentBookings.map((booking) => {
                    const status = normalizeStatus(booking.status);
                    const badgeClass = {
                      Pending: 'badge-pending',
                      Confirmed: 'badge-confirmed',
                      Completed: 'badge-completed',
                      Cancelled: 'badge-cancelled',
                    }[status] || 'badge-pending';

                    return (
                      <tr key={booking.id}>
                        <td>
                          <strong style={{ color: 'var(--primary)' }}>
                            {booking.id}
                          </strong>
                        </td>
                        <td><strong>{booking.petName}</strong></td>
                        <td>{booking.ownerName}</td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              backgroundColor: 'var(--bg-light)',
                              color: 'var(--primary)',
                              fontWeight: 600,
                            }}
                          >
                            {booking.service}
                          </span>
                        </td>
                        <td>
                          {booking.date} {booking.time}
                        </td>
                        <td>
                          <span className={`badge ${badgeClass}`}>
                            {booking.status}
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
      </div>
    </>
  );
};

export default AdminDashboard;
