
import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    password: '',
    status: 'Active',
  });

  const loadData = async () => {
    setLoading(true);

    try {
      const response = await api.get('/users');
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to load users:', err);
      alert(
        err.response?.data?.message ||
        'Failed to load users. Please check that the Laravel backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'Manage Users';
    if (desc) {
      desc.textContent =
        'Register system logins for users, reset credentials, and edit access status.';
    }

    loadData();
  }, []);

  const handleOpenModal = (user = null) => {
    if (user) {
      setFormData({
        id: user.id,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
        status: user.status || 'Active',
      });
    } else {
      setFormData({
        id: '',
        name: '',
        email: '',
        phone: '',
        password: '',
        status: 'Active',
      });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!saving) setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const dataToSave = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || null,
      status: formData.status,
    };

    if (formData.password.trim()) {
      dataToSave.password = formData.password;
    }

    if (!formData.id && !dataToSave.password) {
      alert('Password is required for new users.');
      return;
    }

    if (dataToSave.password && dataToSave.password.length < 8) {
      alert('Password must contain at least 8 characters.');
      return;
    }

    setSaving(true);

    try {
      if (formData.id) {
        await api.put(`/users/${formData.id}`, dataToSave);
        alert('User updated successfully!');
      } else {
        await api.post('/users', dataToSave);
        alert('User registered successfully!');
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Failed to save user:', err);

      const errors = err.response?.data?.errors;
      const validationMessage = errors
        ? Object.values(errors).flat().join('\n')
        : null;

      alert(
        validationMessage ||
        err.response?.data?.message ||
        'Failed to save user. Please check the form and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await api.delete(`/users/${id}`);
      alert('User deleted.');
      await loadData();
    } catch (err) {
      console.error('Failed to delete user:', err);
      alert(
        err.response?.data?.message ||
        'Failed to delete user. Please try again.'
      );
    }
  };

  const filteredUsers = users.filter((user) => {
    const searchString = `${user.name || ''} ${user.email || ''}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  return (
    <>
      <section
        className="dashboard-actions"
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '20px',
        }}
      >
        <button
          className="btn-primary"
          onClick={() => handleOpenModal()}
        >
          <i className="fas fa-plus"></i> Register User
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
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Phone Number</th>
                <th>Account Status</th>
                <th>Actions</th>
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
                    Loading...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const badgeClass =
                    user.status === 'Active'
                      ? 'badge-confirmed'
                      : 'badge-cancelled';

                  return (
                    <tr key={user.id}>
                      <td>
                        <strong style={{ color: 'var(--primary)' }}>
                          {user.id}
                        </strong>
                      </td>
                      <td><strong>{user.name}</strong></td>
                      <td>{user.email}</td>
                      <td>{user.phone || '-'}</td>
                      <td>
                        <span className={`badge ${badgeClass}`}>
                          {user.status || 'Active'}
                        </span>
                      </td>
                      <td className="table-actions">
                        <button
                          className="btn-icon edit"
                          title="Edit User"
                          onClick={() => handleOpenModal(user)}
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>

                        <button
                          className="btn-icon delete"
                          title="Delete User"
                          onClick={() => handleDelete(user.id)}
                        >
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
              <h3>
                {formData.id ? 'Edit User Details' : 'Register User'}
              </h3>

              <button
                className="modal-close"
                onClick={handleCloseModal}
                disabled={saving}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>
                      Portal Password {formData.id ? '' : '*'}
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder={
                        formData.id
                          ? 'Leave blank to keep unchanged'
                          : 'Enter password'
                      }
                      required={!formData.id}
                      minLength={8}
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Login Access status *</label>
                    <select
                      className="form-control"
                      required
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive / Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminUsers;
