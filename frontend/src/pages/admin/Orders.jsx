import { useEffect, useState } from 'react';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const AdminOrders = () => {
  useDashboardPageHeader('Manage Orders', 'Review customer product purchases and update order fulfillment statuses.');

  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = () => setOrders(DashboardStore.orders.getAll());

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = (id, status) => {
    DashboardStore.orders.update(id, { status });
    loadOrders();
    if (selectedOrder && selectedOrder.id === id) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this order record?')) return;
    DashboardStore.orders.delete(id);
    if (selectedOrder?.id === id) setSelectedOrder(null);
    loadOrders();
  };

  const filtered = orders.filter((o) => {
    const matchesSearch = `${o.id} ${o.customerName} ${o.customerEmail} ${o.items}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? o.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <section className="dashboard-panel">
        <div className="panel-header">
          <div className="action-bar">
            <div className="search-bar">
              <i className="fas fa-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search orders by ID, customer, or product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No orders found.</td></tr>
              ) : (
                filtered.map((ord) => {
                  let badgeClass = 'badge-pending';
                  if (ord.status === 'Processing' || ord.status === 'Shipped') badgeClass = 'badge-confirmed';
                  if (ord.status === 'Delivered') badgeClass = 'badge-completed';
                  if (ord.status === 'Cancelled') badgeClass = 'badge-cancelled';

                  return (
                    <tr key={ord.id}>
                      <td><strong style={{ color: 'var(--primary)' }}>{ord.id}</strong></td>
                      <td>
                        <strong>{ord.customerName}</strong>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{ord.customerEmail}</div>
                      </td>
                      <td>{ord.items}</td>
                      <td><strong>${Number(ord.total).toFixed(2)}</strong></td>
                      <td>{ord.date}</td>
                      <td><span className={`badge ${badgeClass}`}>{ord.status}</span></td>
                      <td className="table-actions">
                        <button type="button" className="btn-icon view" title="Inspect & Update" onClick={() => setSelectedOrder(ord)}>
                          <i className="fas fa-eye"></i>
                        </button>
                        <button type="button" className="btn-icon delete" title="Delete Order" onClick={() => handleDelete(ord.id)}>
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedOrder && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Order Details — {selectedOrder.id}</h3>
              <button type="button" className="modal-close" onClick={() => setSelectedOrder(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
                <p><strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.customerEmail})</p>
                <p><strong>Items:</strong> {selectedOrder.items}</p>
                <p><strong>Total:</strong> ${Number(selectedOrder.total).toFixed(2)}</p>
                <p><strong>Order Date:</strong> {selectedOrder.date}</p>
                <p><strong>Delivery Address:</strong> {selectedOrder.shippingAddress}</p>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Update Fulfillment Status</label>
                <select
                  className="form-control"
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-primary" onClick={() => setSelectedOrder(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminOrders;
