import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const UserMyOrders = () => {
  const { user } = useOutletContext();
  useDashboardPageHeader('My Orders', 'Place orders for pet food and supplies and track delivery status.');

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({
    productId: '',
    quantity: 1,
    shippingAddress: ''
  });

  const loadData = () => {
    const allProducts = DashboardStore.products.getAll();
    const availableProducts = allProducts.filter((p) => p.stock > 0);
    setProducts(availableProducts);

    const allOrders = DashboardStore.orders.getAll();
    const mine = allOrders.filter(
      (o) => o.customerEmail?.toLowerCase() === user.email?.toLowerCase() || o.userId === 'demo'
    );
    setOrders(mine);

    if (availableProducts.length > 0 && !orderForm.productId) {
      setOrderForm((prev) => ({ ...prev, productId: availableProducts[0].id }));
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const selectedProduct = products.find((p) => p.id === orderForm.productId);
  const computedTotal = selectedProduct ? Number(selectedProduct.price) * Number(orderForm.quantity || 1) : 0;

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!selectedProduct) {
      alert('Please select a product.');
      return;
    }
    const qty = Math.max(1, Number(orderForm.quantity || 1));
    if (qty > selectedProduct.stock) {
      alert(`Only ${selectedProduct.stock} unit(s) available in stock.`);
      return;
    }

    const newStock = selectedProduct.stock - qty;
    DashboardStore.products.update(selectedProduct.id, {
      stock: newStock,
      status: newStock === 0 ? 'Out of Stock' : newStock <= 10 ? 'Low Stock' : 'In Stock'
    });

    DashboardStore.orders.create({
      userId: user.id || user.email,
      customerName: user.name,
      customerEmail: user.email,
      items: `${selectedProduct.name} × ${qty}`,
      total: Number(selectedProduct.price) * qty,
      status: 'Pending',
      shippingAddress: orderForm.shippingAddress.trim(),
      date: new Date().toISOString().split('T')[0]
    });

    DashboardStore.notifications.create({
      userId: user.email,
      title: 'Order Confirmed',
      message: `Order for ${selectedProduct.name} × ${qty} ($${Number(selectedProduct.price) * qty}) has been placed.`,
      type: 'order',
      read: false,
      createdAt: new Date().toISOString().split('T')[0]
    });

    setIsModalOpen(false);
    setOrderForm({ productId: products[0]?.id || '', quantity: 1, shippingAddress: '' });
    loadData();
    alert('Order placed successfully!');
  };

  const handleCancelOrder = (id) => {
    if (!window.confirm('Cancel this pending order?')) return;
    DashboardStore.orders.update(id, { status: 'Cancelled' });
    loadData();
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = `${o.id} ${o.items} ${o.shippingAddress}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? o.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <i className="fas fa-shopping-bag"></i> New Order
        </button>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <div className="action-bar">
            <div className="search-bar">
              <i className="fas fa-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search orders by ID, product, or address..."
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
                <th>Items</th>
                <th>Total</th>
                <th>Shipping Address</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No orders found.</td></tr>
              ) : (
                filteredOrders.map((ord) => {
                  let badgeClass = 'badge-pending';
                  if (ord.status === 'Processing' || ord.status === 'Shipped') badgeClass = 'badge-confirmed';
                  if (ord.status === 'Delivered') badgeClass = 'badge-completed';
                  if (ord.status === 'Cancelled') badgeClass = 'badge-cancelled';

                  return (
                    <tr key={ord.id}>
                      <td><strong style={{ color: 'var(--primary)' }}>{ord.id}</strong></td>
                      <td><strong>{ord.items}</strong></td>
                      <td>${Number(ord.total).toFixed(2)}</td>
                      <td>{ord.shippingAddress}</td>
                      <td>{ord.date}</td>
                      <td><span className={`badge ${badgeClass}`}>{ord.status}</span></td>
                      <td className="table-actions">
                        {ord.status === 'Pending' && (
                          <button type="button" className="btn-icon delete" title="Cancel Order" onClick={() => handleCancelOrder(ord.id)}>
                            <i className="fas fa-times-circle"></i>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Place Product Order</h3>
              <button type="button" className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handlePlaceOrder}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Select Product *</label>
                  <select
                    className="form-control"
                    required
                    value={orderForm.productId}
                    onChange={(e) => setOrderForm({ ...orderForm, productId: e.target.value })}
                  >
                    {products.length === 0 ? (
                      <option value="">No products in stock</option>
                    ) : (
                      products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ${p.price} ({p.stock} left)
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      max={selectedProduct?.stock || 1}
                      className="form-control"
                      required
                      value={orderForm.quantity}
                      onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Order Total</label>
                    <input type="text" className="form-control" readOnly value={`$${computedTotal.toFixed(2)}`} />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Delivery Address *</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    required
                    placeholder="Street, Sangkat, Khan, Phnom Penh..."
                    value={orderForm.shippingAddress}
                    onChange={(e) => setOrderForm({ ...orderForm, shippingAddress: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={!selectedProduct}>Confirm Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserMyOrders;
