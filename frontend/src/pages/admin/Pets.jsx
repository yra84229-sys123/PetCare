import { useEffect, useState } from 'react';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import api from '../../services/api';

const DEFAULT_PET_PHOTO =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300';

const emptyForm = {
  id: '',
  name: '',
  ownerId: '',
  species: 'Dog',
  breed: '',
  age: '',
  gender: 'Male',
  weight: '',
  photo: DEFAULT_PET_PHOTO,
};

const AdminPets = () => {
  useDashboardPageHeader(
    'Manage Pets',
    'Register new pets, update breed and weight records, and link them to owners.'
  );

  const [pets, setPets] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    loadData();
  }, []);

  // Load pets AND owners from Laravel + MySQL.
  const loadData = async () => {
    try {
      setLoading(true);

      const [petsResponse, ownersResponse] = await Promise.all([
        api.get('/pets'),
        api.get('/owners'),
      ]);

      const allPets = Array.isArray(petsResponse.data)
        ? petsResponse.data
        : [];

      const allOwners = Array.isArray(ownersResponse.data)
        ? ownersResponse.data
        : [];

      setOwners(allOwners);

      setPets(
        allPets.map((pet) => ({
          ...pet,
          photo: pet.image ?? '',
          ownerId: pet.owner_id ?? '',
          weight: pet.weight ?? '',
        }))
      );
    } catch (error) {
      console.error('Failed to load pets and owners:', error);

      const message =
        error.response?.data?.message ||
        'Failed to load pets or owners. Make sure the Laravel backend is running.';

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (pet = null) => {
    if (pet) {
      setFormData({
        id: pet.id,
        name: pet.name ?? '',
        ownerId: String(pet.owner_id ?? ''),
        species: pet.species ?? 'Dog',
        breed: pet.breed ?? '',
        age: pet.age ?? '',
        gender: pet.gender ?? 'Male',
        weight: pet.weight ?? '',
        photo: pet.image ?? pet.photo ?? DEFAULT_PET_PHOTO,
      });
    } else {
      setFormData({ ...emptyForm });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ ...emptyForm });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      alert('Please enter the pet name.');
      return;
    }

    if (!formData.ownerId) {
      alert('Please select an owner.');
      return;
    }

    const selectedOwner = owners.find(
      (owner) => String(owner.id) === String(formData.ownerId)
    );

    if (!selectedOwner) {
      alert('The selected owner was not found. Please refresh and select an owner again.');
      return;
    }

    const age =
      formData.age === '' ? null : Number(formData.age);

    const weight =
      formData.weight === '' ? null : Number(formData.weight);

    if (age !== null && (!Number.isInteger(age) || age < 0)) {
      alert('Age must be a whole number greater than or equal to 0.');
      return;
    }

    if (
      weight !== null &&
      (!Number.isFinite(weight) || weight < 0)
    ) {
      alert('Please enter a valid weight.');
      return;
    }

    // Use the real MySQL owner ID, not a Firebase ID.
    const dataToSave = {
      name: formData.name.trim(),
      owner_id: Number(selectedOwner.id),
      species: formData.species,
      breed: formData.breed.trim() || null,
      age,
      gender: formData.gender,
      weight,
      image: formData.photo.trim() || null,
    };

    try {
      const isEditing = Boolean(formData.id);

      if (isEditing) {
        await api.put(`/pets/${formData.id}`, dataToSave);
      } else {
        await api.post('/pets', dataToSave);
      }

      alert(
        isEditing
          ? 'Pet updated successfully!'
          : 'Pet registered successfully!'
      );

      handleCloseModal();
      await loadData();
    } catch (error) {
      console.error('Save pet error:', error);

      const validationErrors = Object.values(
        error.response?.data?.errors || {}
      )
        .flat()
        .join('\n');

      alert(
        validationErrors ||
          error.response?.data?.message ||
          'Failed to save pet. Check your Laravel backend.'
      );
    }
  };

  const handleDelete = async (petId) => {
    if (!window.confirm('Are you sure you want to delete this pet?')) {
      return;
    }

    try {
      await api.delete(`/pets/${petId}`);

      alert('Pet deleted successfully!');
      await loadData();
    } catch (error) {
      console.error('Delete pet error:', error);

      alert(
        error.response?.data?.message ||
          'Failed to delete pet. Please try again.'
      );
    }
  };

  const filteredPets = pets.filter((pet) => {
    const owner = owners.find(
      (item) => String(item.id) === String(pet.owner_id ?? '')
    );

    const searchText = [
      pet.name,
      pet.breed,
      pet.id,
      owner?.name ?? '',
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch = searchText.includes(
      searchTerm.toLowerCase()
    );

    const matchesSpecies =
      !speciesFilter || pet.species === speciesFilter;

    return matchesSearch && matchesSpecies;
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
          type="button"
          className="btn-primary"
          onClick={() => handleOpenModal()}
        >
          <i className="fas fa-plus"></i> Add Pet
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
              <i className="fas fa-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search pet name, breed, ID, or owner..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>

            <select
              className="filter-select"
              value={speciesFilter}
              onChange={(event) =>
                setSpeciesFilter(event.target.value)
              }
            >
              <option value="">All Species</option>
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Bird">Bird</option>
              <option value="Rabbit">Rabbit</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Photo</th>
                <th>Pet Name</th>
                <th>Owner</th>
                <th>Species</th>
                <th>Breed</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Weight</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="10"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Loading...
                  </td>
                </tr>
              ) : filteredPets.length === 0 ? (
                <tr>
                  <td
                    colSpan="10"
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No pets found.
                  </td>
                </tr>
              ) : (
                filteredPets.map((pet) => {
                  const owner = owners.find(
                    (item) =>
                      String(item.id) ===
                      String(pet.owner_id ?? '')
                  );

                  return (
                    <tr key={pet.id}>
                      <td>
                        <strong
                          style={{ color: 'var(--primary)' }}
                        >
                          {pet.id}
                        </strong>
                      </td>

                      <td>
                        <img
                          src={
                            pet.image ||
                            pet.photo ||
                            DEFAULT_PET_PHOTO
                          }
                          alt={pet.name}
                          className="table-avatar"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              DEFAULT_PET_PHOTO;
                          }}
                        />
                      </td>

                      <td>
                        <strong>{pet.name}</strong>
                      </td>

                      <td>
                        {owner?.name || (
                          <span
                            style={{
                              color: 'var(--color-cancelled)',
                            }}
                          >
                            Unknown Owner
                          </span>
                        )}
                      </td>

                      <td>{pet.species}</td>
                      <td>{pet.breed || '—'}</td>
                      <td>
                        {pet.age !== null &&
                        pet.age !== undefined &&
                        pet.age !== ''
                          ? `${pet.age} yrs`
                          : '—'}
                      </td>
                      <td>{pet.gender || '—'}</td>
                      <td>
                        {pet.weight !== null &&
                        pet.weight !== undefined &&
                        pet.weight !== ''
                          ? `${pet.weight} kg`
                          : '—'}
                      </td>

                      <td className="table-actions">
                        <button
                          type="button"
                          className="btn-icon edit"
                          title="Edit"
                          aria-label="Edit Pet"
                          onClick={() => handleOpenModal(pet)}
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>

                        <button
                          type="button"
                          className="btn-icon delete"
                          title="Delete"
                          aria-label="Delete Pet"
                          onClick={() => handleDelete(pet.id)}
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
        <div
          className="modal active"
          onClick={handleCloseModal}
        >
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h3>
                {formData.id
                  ? 'Edit Pet Details'
                  : 'Register New Pet'}
              </h3>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Pet Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.name}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          name: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Owner *</label>
                    <select
                      className="form-control"
                      required
                      value={formData.ownerId}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          ownerId: event.target.value,
                        })
                      }
                    >
                      <option value="">Select Owner</option>

                      {owners.map((owner) => (
                        <option
                          key={owner.id}
                          value={String(owner.id)}
                        >
                          {owner.name}
                          {owner.email
                            ? ` (${owner.email})`
                            : ''}
                        </option>
                      ))}
                    </select>

                    {owners.length === 0 && (
                      <small
                        style={{
                          color: 'var(--color-cancelled)',
                          display: 'block',
                          marginTop: '4px',
                        }}
                      >
                        No owners found. Check the owner database.
                      </small>
                    )}
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Species *</label>
                    <select
                      className="form-control"
                      required
                      value={formData.species}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          species: event.target.value,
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
                      value={formData.breed}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          breed: event.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="modal-grid-3">
                  <div className="form-group">
                    <label>Age (Years)</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="1"
                      value={formData.age}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          age: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      className="form-control"
                      value={formData.gender}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          gender: event.target.value,
                        })
                      }
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Weight (kg)</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="0.1"
                      value={formData.weight}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          weight: event.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div
                  className="form-group"
                  style={{ marginBottom: 0 }}
                >
                  <label>Photo URL</label>
                  <input
                    type="url"
                    className="form-control"
                    value={formData.photo}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        photo: event.target.value,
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
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                >
                  {formData.id
                    ? 'Save Changes'
                    : 'Register Pet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminPets;