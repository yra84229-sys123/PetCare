import { useEffect, useState } from 'react';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const AdminServices = () => {
  useDashboardPageHeader('Manage Services', 'Create, update, and organize PawBuddy clinic and grooming services.');

  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Veterinary',
    duration: '1 hr',
    price: 50,
    status: 'Active',
    description: ''
  });

  const loadServices = () => setServices(DashboardStore.services.getAll());

  useEffect(() => {
    loadServices();
  }, []);

  const handleOpenModal = (service = null) => {
    if (service) {
      setFormData({ ...service });
    } else {
      setFormData({
        id: '',
        name: '',
        category: 'Veterinary',
        duration: '1 hr',
        price: 50,
        status: 'Active',
        description: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      duration: formData.duration.trim(),
      price: Number(formData.price),
      status: formData.status,
      description: formData.description.trim()
    };

    if (formData.id) {
      DashboardStore.services.update(formData.id, payload);
    } else {
      DashboardStore.services.create(payload);
    }
    setIsModalOpen(false);
    loadServices();
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this service?')) return;
    DashboardStore.services.delete(id);
    loadServices();
  };

  const filtered = services.filter((s) => {
    const matchesSearch = `${s.id} ${s.name} ${s.description}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter ? s.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn-primary" onClick={() => handleOpenModal()}>
          <i className="fas fa-plus"></i> Add Service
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
                placeholder="Search services by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Veterinary">Veterinary</option>
              <option value="Grooming">Grooming</option>
              <option value="Boarding">Boarding</option>
              <option value="Wellness">Wellness</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Service Name</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No services found.</td></tr>
              ) : (
                filtered.map((srv) => (
                  <tr key={srv.id}>
                    <td><strong style={{ color: 'var(--primary)' }}>{srv.id}</strong></td>
                    <td>
                      <strong>{srv.name}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{srv.description}</div>
                    </td>
                    <td>{srv.category}</td>
                    <td>{srv.duration}</td>
                    <td><strong>${Number(srv.price).toFixed(2)}</strong></td>
                    <td>
                      <span className={`badge ${srv.status === 'Active' ? 'badge-completed' : 'badge-cancelled'}`}>
                        {srv.status}
                      </span>
                    </td>
                    <td className="table-actions">
                      <button type="button" className="btn-icon edit" title="Edit" onClick={() => handleOpenModal(srv)}>
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      <button type="button" className="btn-icon delete" title="Delete" onClick={() => handleDelete(srv.id)}>
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{formData.id ? 'Edit Service' : 'Add New Service'}</h3>
              <button type="button" className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Service Name *</label>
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
                      <option value="Veterinary">Veterinary</option>
                      <option value="Grooming">Grooming</option>
                      <option value="Boarding">Boarding</option>
                      <option value="Wellness">Wellness</option>
                    </select>
                  </div>
                </div>

                <div className="modal-grid-3">
                  <div className="form-group">
                    <label>Duration *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="e.g. 1 hr"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Price ($) *</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="form-control"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Status *</label>
                    <select
                      className="form-control"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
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
                <button type="submit" className="btn-primary">Save Service</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminServices;
