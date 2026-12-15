
import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

const AdminOwners = () => {
  const [owners, setOwners] = useState([]);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [ownersResponse, petsResponse] = await Promise.all([
        api.get('/owners'),
        api.get('/pets'),
      ]);

      setOwners(
        Array.isArray(ownersResponse.data)
          ? ownersResponse.data
          : ownersResponse.data.data || []
      );

      setPets(
        Array.isArray(petsResponse.data)
          ? petsResponse.data
          : petsResponse.data.data || []
      );
    } catch (err) {
      console.error('Failed to load owners and pets:', err);
      setError(
        err.response?.data?.message ||
        'Failed to load owner records. Make sure the Laravel backend is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'Manage Owner Records';
    if (desc) {
      desc.textContent =
        'Register and update customer contact details and view their registered pets.';
    }

    loadData();
  }, [loadData]);

  const handleOpenModal = (owner = null) => {
    setError('');

    if (owner) {
      setFormData({
        id: owner.id,
        name: owner.name || '',
        phone: owner.phone || '',
        email: owner.email || '',
        address: owner.address || '',
      });
    } else {
      setFormData({
        id: '',
        name: '',
        phone: '',
        email: '',
        address: '',
      });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!saving) {
      setIsModalOpen(false);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const dataToSave = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
    };

    try {
      if (formData.id) {
        await api.put(`/owners/${formData.id}`, dataToSave);
        alert('Owner updated successfully!');
      } else {
        await api.post('/owners', dataToSave);
        alert('Owner registered successfully!');
      }

      setIsModalOpen(false);
      setFormData({
        id: '',
        name: '',
        phone: '',
        email: '',
        address: '',
      });

      await loadData();
    } catch (err) {
      console.error('Failed to save owner:', err);

      const validationErrors = err.response?.data?.errors;
      const validationMessage = validationErrors
        ? Object.values(validationErrors).flat().join('\n')
        : '';

      const message =
        validationMessage ||
        err.response?.data?.message ||
        'Failed to save owner. Please check the Laravel backend.';

      setError(message);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this owner? Owners with registered pets may not be deletable.'
      )
    ) {
      return;
    }

    setError('');

    try {
      await api.delete(`/owners/${id}`);
      alert('Owner deleted successfully!');
      await loadData();
    } catch (err) {
      console.error('Failed to delete owner:', err);

      const message =
        err.response?.data?.message ||
        'Failed to delete owner. They may still have registered pets or related records.';

      setError(message);
      alert(message);
    }
  };

  const filteredOwners = owners.filter((owner) => {
    const searchString =
      `${owner.name || ''} ${owner.email || ''} ${owner.phone || ''} ${owner.id}`
        .toLowerCase();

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
          <i className="fas fa-plus"></i> Add Owner
        </button>
      </section>

      {error && !isModalOpen && (
        <div
          role="alert"
          style={{
            padding: '12px',
            marginBottom: '16px',
            borderRadius: '8px',
            color: '#b42318',
            backgroundColor: '#fef3f2',
          }}
        >
          {error}
        </div>
      )}

      <section className="dashboard-panel">
        <div className="panel-header">
          <div className="action-bar">
            <div className="search-bar">
              <i className="fas fa-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search owners by name, phone, or email..."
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
                <th>Owner ID</th>
                <th>Full Name</th>
                <th>Phone Number</th>
                <th>Email Address</th>
                <th>Home Address</th>
                <th>Pets Registered</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Loading...
                  </td>
                </tr>
              ) : filteredOwners.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No owners found.
                  </td>
                </tr>
              ) : (
                filteredOwners.map((owner) => {
                  const ownerPets = pets.filter(
                    (pet) => Number(pet.owner_id) === Number(owner.id)
                  );

                  return (
                    <tr key={owner.id}>
                      <td>
                        <strong style={{ color: 'var(--primary)' }}>
                          {owner.id}
                        </strong>
                      </td>

                      <td>
                        <strong>{owner.name}</strong>
                      </td>

                      <td>{owner.phone || '—'}</td>
                      <td>{owner.email || '—'}</td>

                      <td
                        style={{
                          maxWidth: '200px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={owner.address || ''}
                      >
                        {owner.address || '—'}
                      </td>

                      <td>
                        <span
                          className="badge"
                          style={{
                            backgroundColor: 'var(--bg-light)',
                            color: 'var(--text-color)',
                            fontWeight: 'bold',
                          }}
                        >
                          {ownerPets.length} Pets
                        </span>
                      </td>

                      <td className="table-actions">
                        <button
                          className="btn-icon edit"
                          title="Edit"
                          onClick={() => handleOpenModal(owner)}
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>

                        <button
                          className="btn-icon delete"
                          title="Delete"
                          onClick={() => handleDelete(owner.id)}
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
                {formData.id ? 'Edit Owner Details' : 'Add New Owner'}
              </h3>

              <button
                className="modal-close"
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && (
                  <div
                    role="alert"
                    style={{
                      padding: '10px',
                      marginBottom: '12px',
                      color: '#b42318',
                      backgroundColor: '#fef3f2',
                      borderRadius: '8px',
                    }}
                  >
                    {error}
                  </div>
                )}

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    maxLength={255}
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phone: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      maxLength={255}
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          email: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Home Address *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: e.target.value,
                      })
                    }
                  />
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
                  {saving ? 'Saving...' : 'Save Owner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminOwners;
