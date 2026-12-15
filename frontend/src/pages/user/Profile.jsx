
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../services/api';

const DEFAULT_PET_IMAGE =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300';

const UserProfile = () => {
  const { user } = useOutletContext();
  const [owner, setOwner] = useState(null);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  const [isPetModalOpen, setIsPetModalOpen] = useState(false);
  const [petFormData, setPetFormData] = useState({
    id: '',
    name: '',
    species: 'Dog',
    breed: '',
    age: '',
    gender: 'Male',
    weight: '',
  });

  const loadData = async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const ownerResponse = await api.get('/owners');
      const owners = Array.isArray(ownerResponse.data)
        ? ownerResponse.data
        : ownerResponse.data?.data ?? [];

      const currentOwner = owners.find(
        (item) =>
          item.email?.toLowerCase() === user.email.toLowerCase()
      );

      setOwner(currentOwner || null);

      if (currentOwner) {
        setProfileData({
          name: currentOwner.name || '',
          email: currentOwner.email || user.email,
          phone: currentOwner.phone || '',
          address: currentOwner.address || '',
        });

        const petsResponse = await api.get('/pets');
        const allPets = Array.isArray(petsResponse.data)
          ? petsResponse.data
          : petsResponse.data?.data ?? [];

        setPets(
          allPets
            .filter(
              (pet) => Number(pet.owner_id) === Number(currentOwner.id)
            )
            .map((pet) => ({
              ...pet,
              photo: pet.image || DEFAULT_PET_IMAGE,
            }))
        );
      } else {
        setPets([]);
        setProfileData({
          name: user.name || user.displayName || '',
          email: user.email,
          phone: '',
          address: '',
        });
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
      alert(
        error.response?.data?.message ||
          'Could not load your profile. Please check that the Laravel backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const title = document.getElementById('page-title');
    const desc = document.getElementById('page-desc');

    if (title) title.textContent = 'My Profile';
    if (desc) {
      desc.textContent =
        'Update your personal details and manage your registered pets.';
    }

    loadData();
  }, [user?.email]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!user?.email) {
      alert('Please sign in again before saving your profile.');
      return;
    }

    const data = {
      name: profileData.name.trim(),
      email: user.email,
      phone: profileData.phone.trim() || null,
      address: profileData.address.trim() || null,
    };

    try {
      if (owner) {
        const response = await api.put(`/owners/${owner.id}`, data);
        setOwner(response.data);
        alert('Profile updated successfully!');
      } else {
        const response = await api.post('/owners', data);
        setOwner(response.data);
        alert('Profile created successfully!');
      }

      await loadData();
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      alert(
        firstValidationError ||
          error.response?.data?.message ||
          error.message ||
          'Could not save your profile.'
      );
    }
  };

  const handleOpenPetModal = (pet = null) => {
    if (pet) {
      setPetFormData({
        id: pet.id,
        name: pet.name || '',
        species: pet.species || 'Dog',
        breed: pet.breed || '',
        age: pet.age ?? '',
        gender: pet.gender || 'Male',
        weight: pet.weight ?? '',
      });
    } else {
      setPetFormData({
        id: '',
        name: '',
        species: 'Dog',
        breed: '',
        age: '',
        gender: 'Male',
        weight: '',
      });
    }

    setIsPetModalOpen(true);
  };

  const handleClosePetModal = () => {
    setIsPetModalOpen(false);
  };

  const handlePetSubmit = async (e) => {
    e.preventDefault();

    if (!owner?.id) {
      alert('Please save your personal information before adding pets.');
      return;
    }

    const data = {
      name: petFormData.name.trim(),
      species: petFormData.species,
      breed: petFormData.breed.trim() || null,
      age: petFormData.age === '' ? null : Number(petFormData.age),
      gender: petFormData.gender,
      weight: petFormData.weight === '' ? null : Number(petFormData.weight),
      owner_id: Number(owner.id),
      image: DEFAULT_PET_IMAGE,
    };

    try {
      if (petFormData.id) {
        const existingPet = pets.find(
          (pet) => String(pet.id) === String(petFormData.id)
        );

        await api.put(`/pets/${petFormData.id}`, {
          ...data,
          image: existingPet?.image || DEFAULT_PET_IMAGE,
        });

        alert('Pet details updated!');
      } else {
        await api.post('/pets', data);
        alert('Pet registered!');
      }

      handleClosePetModal();
      await loadData();
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      alert(
        firstValidationError ||
          error.response?.data?.message ||
          error.message ||
          'Could not save pet details.'
      );
    }
  };

  const handleDeletePet = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this pet? Active bookings will prevent deletion.'
      )
    ) {
      return;
    }

    try {
      await api.delete(`/pets/${id}`);
      alert('Pet deleted.');
      await loadData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Could not delete the pet. Check whether active bookings prevent deletion.'
      );
    }
  };

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '30px',
        }}
        className="cards-grid-3"
      >
        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Personal Information</h2>
          </div>

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                className="form-control"
                required
                value={profileData.name}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    name: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group">
              <label>Email Address (Login)</label>
              <input
                type="email"
                className="form-control"
                disabled
                value={profileData.email}
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                className="form-control"
                required
                value={profileData.phone}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    phone: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group">
              <label>Address *</label>
              <textarea
                className="form-control"
                rows="3"
                required
                value={profileData.address}
                onChange={(e) =>
                  setProfileData({
                    ...profileData,
                    address: e.target.value,
                  })
                }
              />
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>My Pets</h2>
            {owner && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleOpenPetModal()}
                style={{ padding: '6px 12px', fontSize: '13px' }}
              >
                <i className="fas fa-plus" /> Add Pet
              </button>
            )}
          </div>

          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Pet Details</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="2"
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        padding: '20px 0',
                      }}
                    >
                      Loading profile...
                    </td>
                  </tr>
                ) : !owner ? (
                  <tr>
                    <td
                      colSpan="2"
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        padding: '20px 0',
                      }}
                    >
                      Please complete your personal information to add pets.
                    </td>
                  </tr>
                ) : pets.length === 0 ? (
                  <tr>
                    <td
                      colSpan="2"
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        padding: '20px 0',
                      }}
                    >
                      No pets found. Click 'Add Pet' to register one.
                    </td>
                  </tr>
                ) : (
                  pets.map((pet) => (
                    <tr key={pet.id}>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                          }}
                        >
                          <img
                            src={pet.photo}
                            alt={pet.name || 'Pet'}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                            }}
                          />
                          <div>
                            <strong style={{ color: 'var(--primary)' }}>
                              {pet.name}
                            </strong>
                            <br />
                            <small style={{ color: 'var(--text-muted)' }}>
                              {pet.species} &bull; {pet.breed || 'Unknown'}{' '}
                              &bull; {pet.age ?? '—'} yrs &bull;{' '}
                              {pet.weight ?? '—'} kg
                            </small>
                          </div>
                        </div>
                      </td>
                      <td className="table-actions">
                        <button
                          type="button"
                          className="btn-icon edit"
                          title="Edit"
                          onClick={() => handleOpenPetModal(pet)}
                        >
                          <i className="fas fa-pencil-alt" />
                        </button>
                        <button
                          type="button"
                          className="btn-icon delete"
                          title="Delete"
                          onClick={() => handleDeletePet(pet.id)}
                        >
                          <i className="fas fa-trash-alt" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {isPetModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>
                {petFormData.id ? 'Edit Pet Details' : 'Register New Pet'}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={handleClosePetModal}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handlePetSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Pet Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={petFormData.name}
                    onChange={(e) =>
                      setPetFormData({
                        ...petFormData,
                        name: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Species *</label>
                    <select
                      className="form-control"
                      required
                      value={petFormData.species}
                      onChange={(e) =>
                        setPetFormData({
                          ...petFormData,
                          species: e.target.value,
                        })
                      }
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Rabbit">Rabbit</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Breed</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Golden Retriever"
                      value={petFormData.breed}
                      onChange={(e) =>
                        setPetFormData({
                          ...petFormData,
                          breed: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Age (Years) *</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      max="30"
                      step="0.1"
                      required
                      value={petFormData.age}
                      onChange={(e) =>
                        setPetFormData({
                          ...petFormData,
                          age: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender *</label>
                    <select
                      className="form-control"
                      required
                      value={petFormData.gender}
                      onChange={(e) =>
                        setPetFormData({
                          ...petFormData,
                          gender: e.target.value,
                        })
                      }
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Unknown">Unknown</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Weight (kg) *</label>
                  <input
                    type="number"
                    className="form-control"
                    min="0"
                    step="0.1"
                    required
                    value={petFormData.weight}
                    onChange={(e) =>
                      setPetFormData({
                        ...petFormData,
                        weight: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={handleClosePetModal}
                  style={{ padding: '8px 24px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '8px 24px' }}
                >
                  Save Pet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserProfile;
