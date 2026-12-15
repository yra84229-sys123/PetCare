
import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';

const getRows = (response) => {
  const data = response?.data;
  return Array.isArray(data) ? data : data?.data ?? [];
};

const getOwnerId = (owner) => owner?.id ?? owner?.owner_id ?? '';
const getPetId = (pet) => pet?.id ?? pet?.pet_id ?? '';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [owners, setOwners] = useState([]);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    ownerId: '',
    petId: '',
    service: '',
    status: 'Pending',
    date: '',
    time: '',
    notes: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [bookingsResponse, ownersResponse, petsResponse] =
        await Promise.all([
          api.get('/bookings'),
          api.get('/owners'),
          api.get('/pets'),
        ]);

      const allBookings = getRows(bookingsResponse);
      const allOwners = getRows(ownersResponse);
      const allPets = getRows(petsResponse);

      setBookings(
        allBookings.map((booking) => ({
          ...booking,
          id: booking.id,
          ownerId: booking.owner_id ?? booking.ownerId ?? booking.owner?.id ?? '',
          petId: booking.pet_id ?? booking.petId ?? booking.pet?.id ?? '',
          owner: booking.owner ?? null,
          pet: booking.pet ?? null,
          date: booking.date ? String(booking.date).slice(0, 10) : '',
          time: booking.time ? String(booking.time).slice(0, 5) : '',
          status: booking.status ?? 'Pending',
          notes: booking.notes ?? '',
        }))
      );

      setOwners(
        allOwners.map((owner) => ({
          ...owner,
          id: owner.id,
          userId: owner.user_id ?? owner.userId ?? '',
        }))
      );

      setPets(
        allPets.map((pet) => ({
          ...pet,
          id: pet.id,
          ownerId: pet.owner_id ?? pet.ownerId ?? '',
        }))
      );
    } catch (err) {
      console.error('Failed to load admin bookings:', err);

      const message =
        err.response?.data?.message ||
        'Could not load bookings. Please check the Laravel server and your admin login.';

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'Manage Appointments';
    if (desc) {
      desc.textContent =
        'View appointments, manage bookings, and update booking statuses.';
    }

    loadData();
  }, [loadData]);

  const handleOpenModal = (booking = null) => {
    if (booking) {
      setFormData({
        id: booking.id,
        ownerId: String(booking.ownerId ?? ''),
        petId: String(booking.petId ?? ''),
        service: booking.service ?? '',
        status: booking.status ?? 'Pending',
        date: booking.date ?? '',
        time: booking.time ?? '',
        notes: booking.notes ?? '',
      });
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      setFormData({
        id: '',
        ownerId: owners.length ? String(owners[0].id) : '',
        petId: '',
        service: '',
        status: 'Pending',
        date: tomorrow.toLocaleDateString('en-CA'),
        time: '09:00',
        notes: '',
      });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!saving) setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.ownerId || !formData.petId || !formData.service) {
      alert('Please complete all required fields.');
      return;
    }

    const payload = {
      owner_id: Number(formData.ownerId),
      pet_id: Number(formData.petId),
      service: formData.service,
      status: formData.status,
      date: formData.date,
      time: formData.time,
      notes: formData.notes.trim(),
    };

    setSaving(true);

    try {
      if (formData.id) {
        await api.put(`/bookings/${formData.id}`, payload);
        alert('Appointment updated successfully!');
      } else {
        await api.post('/bookings', payload);
        alert('Appointment created successfully!');
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Failed to save booking:', err);

      alert(
        err.response?.data?.message ||
          'Could not save the appointment. Please check the required fields and permissions.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to permanently delete this booking?'
      )
    ) {
      return;
    }

    try {
      await api.delete(`/bookings/${id}`);
      alert('Booking deleted successfully!');
      await loadData();
    } catch (err) {
      console.error('Failed to delete booking:', err);

      alert(
        err.response?.data?.message || 'Could not delete this booking.'
      );
    }
  };

  const getBookingOwner = (booking) =>
    booking.owner ||
    owners.find(
      (owner) => String(owner.id) === String(booking.ownerId)
    );

  const getBookingPet = (booking) =>
    booking.pet ||
    pets.find((pet) => String(pet.id) === String(booking.petId));

  const filteredBookings = bookings
    .filter((booking) => {
      const owner = getBookingOwner(booking);
      const pet = getBookingPet(booking);

      const ownerName =
        owner?.name || owner?.user?.name || owner?.email || '';
      const petName = pet?.name || '';
      const bookingId = String(booking.id ?? '');

      const searchString =
        `${bookingId} ${ownerName} ${petName} ${booking.service ?? ''}`.toLowerCase();

      const matchesSearch = searchString.includes(
        searchTerm.trim().toLowerCase()
      );

      const matchesDate = dateFilter
        ? booking.date === dateFilter
        : true;

      const matchesStatus = statusFilter
        ? booking.status === statusFilter
        : true;

      return matchesSearch && matchesDate && matchesStatus;
    })
    .sort(
      (a, b) =>
        new Date(`${b.date}T${b.time || '00:00'}`) -
        new Date(`${a.date}T${a.time || '00:00'}`)
    );

  const availablePetsForSelectedOwner = pets.filter(
    (pet) => String(pet.ownerId) === String(formData.ownerId)
  );

  const getStatusClass = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'badge-confirmed';
      case 'Completed':
        return 'badge-completed';
      case 'Cancelled':
        return 'badge-cancelled';
      default:
        return 'badge-pending';
    }
  };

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
          type="button"
          className="btn-primary"
          onClick={() => handleOpenModal()}
        >
          <i className="fas fa-plus" /> Book Appointment
        </button>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <div
            className="action-bar"
            style={{
              display: 'flex',
              gap: '15px',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <div className="search-bar">
              <i className="fas fa-search" />
              <input
                type="text"
                className="form-control"
                placeholder="Search by pet name, owner, service, or Booking ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <input
              type="date"
              className="filter-select"
              style={{ minHeight: '48px' }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <button
              type="button"
              className="btn-outline"
              onClick={loadData}
              disabled={loading}
            >
              <i className="fas fa-sync-alt" /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              margin: '16px',
              padding: '12px',
              borderRadius: '8px',
              color: '#b42318',
              background: '#fef3f2',
            }}
          >
            {error}
          </div>
        )}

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
                <th>Notes Summary</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Loading bookings...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {error ? 'Unable to load bookings.' : 'No bookings found.'}
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const owner = getBookingOwner(booking);
                  const pet = getBookingPet(booking);

                  return (
                    <tr key={booking.id}>
                      <td>
                        <strong style={{ color: 'var(--primary)' }}>
                          #{booking.id}
                        </strong>
                      </td>

                      <td>
                        <strong>{pet?.name || 'Unknown Pet'}</strong>
                      </td>

                      <td>
                        {owner?.name ||
                          owner?.user?.name ||
                          owner?.email ||
                          'Unknown Owner'}
                      </td>

                      <td>
                        <span
                          className="badge"
                          style={{
                            backgroundColor: 'var(--bg-light)',
                            color: 'var(--primary)',
                            fontWeight: 600,
                          }}
                        >
                          {booking.service || 'Not specified'}
                        </span>
                      </td>

                      <td>
                        {booking.date || '—'}
                        <br />
                        <small>{booking.time || '—'}</small>
                      </td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(booking.status)}`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td
                        style={{
                          maxWidth: '150px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={booking.notes}
                      >
                        {booking.notes || (
                          <span
                            style={{
                              color: 'var(--text-muted)',
                              fontStyle: 'italic',
                            }}
                          >
                            None
                          </span>
                        )}
                      </td>

                      <td className="table-actions">
                        <button
                          type="button"
                          className="btn-icon edit"
                          title="Edit"
                          onClick={() => handleOpenModal(booking)}
                        >
                          <i className="fas fa-pencil-alt" />
                        </button>

                        <button
                          type="button"
                          className="btn-icon delete"
                          title="Delete"
                          onClick={() => handleDelete(booking.id)}
                        >
                          <i className="fas fa-trash-alt" />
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
                {formData.id
                  ? 'Edit Appointment'
                  : 'Create Appointment Booking'}
              </h3>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
                disabled={saving}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Owner Client *</label>

                    <select
                      className="form-control"
                      required
                      value={formData.ownerId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          ownerId: e.target.value,
                          petId: '',
                        })
                      }
                    >
                      <option value="">Select Owner</option>

                      {owners.map((owner) => (
                        <option key={owner.id} value={String(owner.id)}>
                          {owner.name ||
                            owner.user?.name ||
                            owner.email ||
                            `Owner #${owner.id}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Pet Patient *</label>

                    <select
                      className="form-control"
                      required
                      value={formData.petId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          petId: e.target.value,
                        })
                      }
                      disabled={!formData.ownerId}
                    >
                      <option value="">Select Pet</option>

                      {availablePetsForSelectedOwner.map((pet) => (
                        <option key={pet.id} value={String(pet.id)}>
                          {pet.name} {pet.species ? `(${pet.species})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Service *</label>

                    <select
                      className="form-control"
                      required
                      value={formData.service}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          service: e.target.value,
                        })
                      }
                    >
                      <option value="">Select Service</option>
                      <option value="Physical Exam">Physical Exam</option>
                      <option value="Dental Care">Dental Care</option>
                      <option value="Flea and Tick Control">
                        Flea and Tick Control
                      </option>
                      <option value="Pet Nutrition">Pet Nutrition</option>
                      <option value="Pet Food">Pet Food</option>
                      <option value="Pet Accessories">Pet Accessories</option>
                      <option value="Health Products">Health Products</option>
                      <option value="Pet Adoption">Pet Adoption</option>
                      <option value="Training Supplies">Training Supplies</option>
                      <option value="Pet Grooming">Pet Grooming</option>
                      <option value="Warm Bathing">Warm Bathing</option>
                      <option value="Pet Vaccination">Pet Vaccination</option>
                      <option value="Pet Boarding">Pet Boarding</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Booking Status *</label>

                    <select
                      className="form-control"
                      required
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="Pending">Pending Approval</option>
                      <option value="Confirmed">Confirmed / Booked</option>
                      <option value="Completed">Service Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Appointment Date *</label>

                    <input
                      type="date"
                      className="form-control"
                      required
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          date: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Appointment Time *</label>

                    <input
                      type="time"
                      className="form-control"
                      required
                      value={formData.time}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          time: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Diagnostic / Styling Notes</label>

                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Enter special requests, allergies, behavioral notes, etc."
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notes: e.target.value,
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
                  {saving ? 'Saving...' : 'Save Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminBookings;
