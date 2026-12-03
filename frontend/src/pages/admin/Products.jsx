import { useEffect, useState } from 'react';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const AdminProducts = () => {
  useDashboardPageHeader('Manage Products', 'Manage pet food, accessories, training tools, and stock levels.');

  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Pet Food',
    price: 20,
    stock: 25,
    status: 'In Stock',
    description: ''
  });

  const loadProducts = () => setProducts(DashboardStore.products.getAll());

  useEffect(() => {
    loadProducts();
  }, []);

  const handleOpenModal = (product = null) => {
    if (product) {
      setFormData({ ...product });
    } else {
      setFormData({
        id: '',
        name: '',
        category: 'Pet Food',
        price: 20,
        stock: 25,
        status: 'In Stock',
        description: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const stockNum = Math.max(0, Number(formData.stock));
    const derivedStatus = stockNum === 0 ? 'Out of Stock' : stockNum <= 10 ? 'Low Stock' : 'In Stock';

    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      stock: stockNum,
      status: formData.status || derivedStatus,
      description: formData.description.trim()
    };

    if (formData.id) {
      DashboardStore.products.update(formData.id, payload);
    } else {
      DashboardStore.products.create(payload);
    }
    setIsModalOpen(false);
    loadProducts();
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this product?')) return;
    DashboardStore.products.delete(id);
    loadProducts();
  };

  const filtered = products.filter((p) => {
    const matchesSearch = `${p.id} ${p.name} ${p.description}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter ? p.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn-primary" onClick={() => handleOpenModal()}>
          <i className="fas fa-plus"></i> Add Product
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
                placeholder="Search products by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Pet Food">Pet Food</option>
              <option value="Pet Accessories">Pet Accessories</option>
              <option value="Health Products">Health Products</option>
              <option value="Training Supplies">Training Supplies</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No products found.</td></tr>
              ) : (
                filtered.map((prod) => {
                  let badgeClass = 'badge-completed';
                  if (prod.status === 'Low Stock') badgeClass = 'badge-pending';
                  if (prod.status === 'Out of Stock') badgeClass = 'badge-cancelled';

                  return (
                    <tr key={prod.id}>
                      <td><strong style={{ color: 'var(--primary)' }}>{prod.id}</strong></td>
                      <td>
                        <strong>{prod.name}</strong>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{prod.description}</div>
                      </td>
                      <td>{prod.category}</td>
                      <td><strong>${Number(prod.price).toFixed(2)}</strong></td>
                      <td>{prod.stock}</td>
                      <td><span className={`badge ${badgeClass}`}>{prod.status}</span></td>
                      <td className="table-actions">
                        <button type="button" className="btn-icon edit" title="Edit" onClick={() => handleOpenModal(prod)}>
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        <button type="button" className="btn-icon delete" title="Delete" onClick={() => handleDelete(prod.id)}>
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

      {isModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{formData.id ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      className="form-control"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="Pet Food">Pet Food</option>
                      <option value="Pet Accessories">Pet Accessories</option>
                      <option value="Health Products">Health Products</option>
                      <option value="Training Supplies">Training Supplies</option>
                    </select>
                  </div>
                </div>

                <div className="modal-grid-3">
                  <div className="form-group">
                    <label>Price ($) *</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      className="form-control"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock Qty *</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      required
                      value={formData.stock}
                      onChange={(e) => {
                        const qty = Number(e.target.value);
                        setFormData({
                          ...formData,
                          stock: e.target.value,
                          status: qty === 0 ? 'Out of Stock' : qty <= 10 ? 'Low Stock' : 'In Stock'
                        });
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Availability *</label>
                    <select
                      className="form-control"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Low Stock">Low Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Description</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminProducts;
