import { useEffect, useState } from 'react';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const AdminReports = () => {
  useDashboardPageHeader('Reports & Analytics', 'Monitor clinic performance, service demand, order volume, and revenue.');

  const [stats, setStats] = useState({
    totalPets: 0,
    totalOwners: 0,
    totalBookings: 0,
    totalUsers: 0,
    statusCounts: { Pending: 0, Confirmed: 0, Completed: 0, Cancelled: 0 }
  });
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const loadReports = async () => {
      setOrders(DashboardStore.orders.getAll());
      setProducts(DashboardStore.products.getAll());

      if (window.PetCareDB) {
        try {
          const [overview, allBookings] = await Promise.all([
            window.PetCareDB.getStats(),
            window.PetCareDB.bookings.getAll()
          ]);
          setStats(overview);
          setBookings(allBookings);
        } catch (err) {
          console.error('Error loading analytics', err);
        }
      }
    };
    loadReports();
  }, []);

  const orderRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const completionRate = stats.totalBookings
    ? Math.round((stats.statusCounts.Completed / stats.totalBookings) * 100)
    : 0;

  const serviceBreakdown = bookings.reduce((acc, b) => {
    const name = b.service || 'Other';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const topServices = Object.entries(serviceBreakdown).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxServiceCount = topServices.length > 0 ? topServices[0][1] : 1;

  const lowStockProducts = products.filter((p) => Number(p.stock) <= 10);

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Pets', stats.totalPets],
      ['Total Owners', stats.totalOwners],
      ['Total Bookings', stats.totalBookings],
      ['Booking Completion Rate (%)', completionRate],
      ['Total Orders', orders.length],
      ['Order Revenue (USD)', orderRevenue.toFixed(2)]
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pawbuddy-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn-primary" onClick={handleExportCsv}>
          <i className="fas fa-download"></i> Export CSV Report
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green"><i className="fas fa-dollar-sign"></i></div>
          <div className="stat-info">
            <h3>${orderRevenue.toFixed(0)}</h3>
            <p>Product Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><i className="fas fa-shopping-cart"></i></div>
          <div className="stat-info">
            <h3>{orders.length}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><i className="fas fa-percentage"></i></div>
          <div className="stat-info">
            <h3>{completionRate}%</h3>
            <p>Booking Completion</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><i className="fas fa-box-open"></i></div>
          <div className="stat-info">
            <h3>{lowStockProducts.length}</h3>
            <p>Low-Stock Items</p>
          </div>
        </div>
      </section>

      <div className="dashboard-main-grid user-dashboard-grid">
        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Top Booked Services</h2>
          </div>

          {topServices.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No booking data available yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {topServices.map(([name, count]) => (
                <div key={name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                    <span>{name}</span>
                    <span style={{ color: 'var(--primary)' }}>{count}</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-light)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(count / maxServiceCount) * 100}%`,
                        height: '100%',
                        backgroundColor: 'var(--color-confirmed)',
                        transition: 'var(--transition)'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Inventory Watchlist</h2>
          </div>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.length === 0 ? (
                  <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>All products are well stocked.</td></tr>
                ) : (
                  lowStockProducts.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.stock}</td>
                      <td>
                        <span className={`badge ${item.stock === 0 ? 'badge-cancelled' : 'badge-pending'}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
};

export default AdminReports;
