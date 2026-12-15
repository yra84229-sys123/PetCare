
import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, Link, useLocation } from 'react-router-dom';
import api from '../../services/api';

const getRows = (response) => {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const toDateString = (value) => {
  if (!value) return '';
  return String(value).slice(0, 10);
};

const services = [
  'Physical Exam',
  'Dental Care',
  'Flea and Tick Control',
  'Pet Nutrition',
  'Pet Food',
  'Pet Accessories',
  'Health Products',
  'Pet Adoption',
  'Training Supplies',
  'Pet Grooming',
  'Warm Bathing',
  'Pet Vaccination',
  'Pet Boarding',
  'Vaccination',
  'Grooming',
  'Emergency Care',
];

const UserBookings = () => {
  const context = useOutletContext() || {};
  const user = context.user;
  const location = useLocation();

  const [owner, setOwner] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [bookingFormData, setBookingFormData] = useState({
    petId: '',
    service: '',
    date: '',
    time: '09:00',
    notes: '',
  });

  const tomorrow = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [ownerResponse, petResponse, bookingResponse] =
        await Promise.all([
          api.get('/owners'),
          api.get('/pets'),
          api.get('/bookings'),
        ]);

      const owners = getRows(ownerResponse);
      const allPets = getRows(petResponse);
      const allBookings = getRows(bookingResponse);

      const currentOwner =
        owners.find(
          (item) =>
            user?.id != null &&
            Number(item.user_id ?? item.userId) === Number(user.id)
        ) ||
        owners.find(
          (item) =>
            item.email?.toLowerCase() === user?.email?.toLowerCase()
        ) ||
        null;

      setOwner(currentOwner);

      const ownerPets = currentOwner
        ? allPets.filter(
            (pet) =>
              Number(pet.owner_id ?? pet.ownerId) ===
              Number(currentOwner.id)
          )
        : [];

      setPets(ownerPets);

      const ownerBookings = currentOwner
        ? allBookings.filter(
            (booking) =>
              Number(booking.owner_id ?? booking.ownerId) ===
              Number(currentOwner.id)
          )
        : [];

      setBookings(ownerBookings);
    } catch (err) {
      console.error('Error loading booking data:', err);

      setError(
        err.response?.data?.message ||
          'Could not load bookings. Please check your connection and sign in again.'
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.email]);

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'My Bookings';

    if (desc) {
      desc.textContent =
        'View your past and upcoming appointments, and book new services.';
    }

    loadData();
  }, [loadData]);

  useEffect(() => {
    if (location.state?.autoOpenModal && !loading) {
      setBookingFormData((previous) => ({
        ...previous,
        date: tomorrow(),
        service: location.state.selectedService || previous.service,
      }));

      setIsModalOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state, loading]);

  const handleOpenModal = () => {
    setError('');

    setBookingFormData((previous) => ({
      ...previous,
      petId: pets.some(
        (pet) => String(pet.id) === String(previous.petId)
      )
        ? previous.petId
        : '',
      date: tomorrow(),
    }));

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!saving) {
      setIsModalOpen(false);
      setError('');
    }
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!owner) {
      setError(
        'Your owner profile could not be found. Please update your profile or contact the administrator.'
      );
      return;
    }

    if (
      !pets.some(
        (pet) => String(pet.id) === String(bookingFormData.petId)
      )
    ) {
      setError('Please select one of your pets.');
      return;
    }

    setSaving(true);

    try {
      await api.post('/bookings', {
        pet_id: Number(bookingFormData.petId),
        service: bookingFormData.service,
        date: bookingFormData.date,
        time: bookingFormData.time,
        notes: bookingFormData.notes.trim(),
      });

      setIsModalOpen(false);

      setBookingFormData({
        petId: '',
        service: '',
        date: tomorrow(),
        time: '09:00',
        notes: '',
      });

      await loadData();
      alert('Booking request sent successfully!');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {}).flat()[0] ||
        err.message ||
        'Could not create your booking.';

      setError(String(message));
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (
      !window.confirm('Are you sure you want to cancel this booking?')
    ) {
      return;
    }

    try {
      await api.put(`/bookings/${id}`, {
        status: 'Cancelled',
      });

      await loadData();
      alert('Booking cancelled successfully!');
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Could not cancel this booking.'
      );
    }
  };

  const filteredBookings = bookings
    .filter((booking) => {
      const pet = pets.find(
        (item) =>
          Number(item.id) ===
          Number(booking.pet_id ?? booking.petId)
      );

      const term = searchTerm.toLowerCase();

      return [
        String(booking.id ?? ''),
        pet?.name || '',
        booking.service || '',
        booking.status || '',
      ].some((value) =>
        String(value).toLowerCase().includes(term)
      );
    })
    .sort(
      (a, b) =>
        new Date(`${toDateString(b.date)}T${b.time || '00:00'}`) -
        new Date(`${toDateString(a.date)}T${a.time || '00:00'}`)
    );

  const fieldStyle = {
    width: '100%',
    boxSizing: 'border-box',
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
          onClick={handleOpenModal}
        >
          <i className="fas fa-plus" /> Book Service
        </button>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <div className="action-bar">
            <div className="search-bar">
              <i className="fas fa-search" />
              <input
                type="text"
                className="form-control"
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>
          </div>
        </div>

        {error && !isModalOpen && (
          <p
            role="alert"
            style={{ padding: '12px 20px', color: '#b42318' }}
          >
            {error}
          </p>
        )}

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Pet Name</th>
                <th>Service</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
                <th>Notes</th>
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
                      padding: '40px 0',
                    }}
                  >
                    Loading...
                  </td>
                </tr>
              ) : !owner ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      padding: '40px 0',
                    }}
                  >
                    Please complete your profile first to view bookings.
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      padding: '40px 0',
                    }}
                  >
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const pet = pets.find(
                    (item) =>
                      Number(item.id) ===
                      Number(booking.pet_id ?? booking.petId)
                  );

                  const status = String(
                    booking.status || 'Pending'
                  ).trim();

                  const normalizedStatus = status.toLowerCase();

                  const badgeClass = {
                    pending: 'badge-pending',
                    confirmed: 'badge-confirmed',
                    completed: 'badge-completed',
                    cancelled: 'badge-cancelled',
                  }[normalizedStatus] || 'badge-pending';

                  const canCancel = [
                    'pending',
                    'confirmed',
                  ].includes(normalizedStatus);

                  return (
                    <tr key={booking.id}>
                      <td>
                        <strong style={{ color: 'var(--primary)' }}>
                          {booking.id}
                        </strong>
                      </td>

                      <td>
                        <strong>{pet?.name || 'Unknown Pet'}</strong>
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
                          {booking.service}
                        </span>
                      </td>

                      <td>
                        {toDateString(booking.date)} {booking.time}
                      </td>

                      <td>
                        <span className={`badge ${badgeClass}`}>
                          {status}
                        </span>
                      </td>

                      <td
                        style={{
                          maxWidth: '150px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={booking.notes || ''}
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
                        {canCancel && (
                          <button
                            type="button"
                            className="btn-icon delete"
                            title="Cancel Booking"
                            aria-label={`Cancel booking ${booking.id}`}
                            onClick={() =>
                              handleCancelBooking(booking.id)
                            }
                          >
                            <i className="fas fa-times-circle" />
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
        <div
          className="modal active"
          onClick={handleCloseModal}
        >
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Request Appointment</h3>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
                aria-label="Close booking form"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleBookingSubmit}>
              <div className="modal-body">
                {error && (
                  <p role="alert" style={{ color: '#b42318' }}>
                    {error}
                  </p>
                )}

                <div className="form-group">
                  <label>Select Pet *</label>

                  <select
                    className="form-control"
                    required
                    value={bookingFormData.petId}
                    onChange={(event) =>
                      setBookingFormData({
                        ...bookingFormData,
                        petId: event.target.value,
                      })
                    }
                    style={fieldStyle}
                  >
                    <option value="" disabled>
                      Select Pet
                    </option>

                    {pets.map((pet) => (
                      <option key={pet.id} value={pet.id}>
                        {pet.name} ({pet.species})
                      </option>
                    ))}
                  </select>

                  {pets.length === 0 ? (
                    <small style={{ display: 'block', marginTop: 5 }}>
                      No pets found. <Link to="/user/pets">View My Pets</Link>
                    </small>
                  ) : (
                    <small style={{ display: 'block', marginTop: 5 }}>
                      Don't see your pet?{' '}
                      <Link to="/user/profile">Update your profile</Link>.
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Service *</label>

                  <select
                    className="form-control"
                    required
                    value={bookingFormData.service}
                    onChange={(event) =>
                      setBookingFormData({
                        ...bookingFormData,
                        service: event.target.value,
                      })
                    }
                    style={fieldStyle}
                  >
                    <option value="" disabled>
                      Select Service
                    </option>

                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Appointment Date *</label>

                    <input
                      type="date"
                      className="form-control"
                      required
                      min={tomorrow()}
                      value={bookingFormData.date}
                      onChange={(event) =>
                        setBookingFormData({
                          ...bookingFormData,
                          date: event.target.value,
                        })
                      }
                      style={fieldStyle}
                    />
                  </div>

                  <div className="form-group">
                    <label>Appointment Time *</label>

                    <input
                      type="time"
                      className="form-control"
                      required
                      value={bookingFormData.time}
                      onChange={(event) =>
                        setBookingFormData({
                          ...bookingFormData,
                          time: event.target.value,
                        })
                      }
                      style={fieldStyle}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Additional Notes</label>

                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Enter special requests, allergies, behavioral notes, etc."
                    value={bookingFormData.notes}
                    onChange={(event) =>
                      setBookingFormData({
                        ...bookingFormData,
                        notes: event.target.value,
                      })
                    }
                    style={fieldStyle}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={handleCloseModal}
                  disabled={saving}
                  style={{ padding: '8px 24px' }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving || pets.length === 0}
                  style={{ padding: '8px 24px' }}
                >
                  {saving ? 'Submitting...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserBookings;
