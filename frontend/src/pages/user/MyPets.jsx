import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';

const DEFAULT_PET_PHOTO = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300';

const UserMyPets = () => {
  const { user } = useOutletContext();
  useDashboardPageHeader('My Pets', 'View, register, and manage your beloved companions.');

  const [owner, setOwner] = useState(null);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    species: 'Dog',
    breed: '',
    age: '',
    gender: 'Male',
    weight: '',
    photo: DEFAULT_PET_PHOTO
  });

  const loadData = async () => {
    if (window.PetCareDB && user) {
      try {
        const owners = await window.PetCareDB.owners.getAll();
        const currentOwner = owners.find((o) => o.email?.toLowerCase() === user.email?.toLowerCase());
        setOwner(currentOwner || null);

        if (currentOwner) {
          const allPets = await window.PetCareDB.pets.getAll();
          setPets(allPets.filter((p) => p.ownerId === currentOwner.id));
        } else {
          setPets([]);
        }
      } catch (err) {
        console.error('Failed to load pets', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleOpenModal = (pet = null) => {
    if (!owner) {
      alert('Please complete your personal information in My Profile before registering a pet.');
      return;
    }
    if (pet) {
      setFormData({
        id: pet.id,
        name: pet.name,
        species: pet.species,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        weight: pet.weight,
        photo: pet.photo || DEFAULT_PET_PHOTO
      });
    } else {
      setFormData({
        id: '',
        name: '',
        species: 'Dog',
        breed: '',
        age: '',
        gender: 'Male',
        weight: '',
        photo: DEFAULT_PET_PHOTO
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!owner) return;

    const payload = {
      name: formData.name.trim(),
      species: formData.species,
      breed: formData.breed.trim() || 'Mixed',
      age: formData.age,
      gender: formData.gender,
      weight: formData.weight,
      ownerId: owner.id,
      photo: formData.photo.trim() || DEFAULT_PET_PHOTO
    };

    try {
      if (formData.id) {
        const existing = await window.PetCareDB.pets.getById(formData.id);
        await window.PetCareDB.pets.update(formData.id, { ...existing, ...payload });
        alert('Pet details updated!');
      } else {
        await window.PetCareDB.pets.create(payload);
        alert('Pet registered successfully!');
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this pet?')) return;
    try {
      await window.PetCareDB.pets.delete(id);
      alert('Pet removed.');
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredPets = pets.filter((p) => {
    const matchesSearch = `${p.name} ${p.breed} ${p.species}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecies = speciesFilter ? p.species === speciesFilter : true;
    return matchesSearch && matchesSpecies;
  });

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'space-between' }}>
        {!owner ? (
          <Link to="/user/profile" className="btn-outline" style={{ padding: '10px 20px', fontSize: '14px' }}>
            <i className="fas fa-user-edit"></i> Complete Profile First
          </Link>
        ) : <div />}
        <button type="button" className="btn-primary" onClick={() => handleOpenModal()}>
          <i className="fas fa-plus"></i> Add Pet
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
                placeholder="Search your pets by name or breed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="filter-select"
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
            >
              <option value="">All Species</option>
              <option value="Dog">Dogs</option>
              <option value="Cat">Cats</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Pet</th>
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
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>Loading pets...</td></tr>
              ) : !owner ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>Please complete your profile in My Profile to manage pets.</td></tr>
              ) : filteredPets.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No pets registered yet.</td></tr>
              ) : (
                filteredPets.map((pet) => (
                  <tr key={pet.id}>
                    <td>
                      <div className="table-avatar-cell">
                        <img src={pet.photo || DEFAULT_PET_PHOTO} alt={pet.name} className="table-avatar" />
                        <div>
                          <div className="table-avatar-text">{pet.name}</div>
                          <div className="table-avatar-sub">{pet.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>{pet.species}</td>
                    <td>{pet.breed}</td>
                    <td>{pet.age} yrs</td>
                    <td>{pet.gender}</td>
                    <td>{pet.weight} kg</td>
                    <td className="table-actions">
                      <button type="button" className="btn-icon edit" title="Edit Pet" onClick={() => handleOpenModal(pet)}>
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      <button type="button" className="btn-icon delete" title="Remove Pet" onClick={() => handleDelete(pet.id)}>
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
              <h3>{formData.id ? 'Edit Pet Details' : 'Register New Pet'}</h3>
              <button type="button" className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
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
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Species *</label>
                    <select
                      className="form-control"
                      value={formData.species}
                      onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Breed *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.breed}
                      onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Gender *</label>
                    <select
                      className="form-control"
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Age (Years) *</label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="0.5"
                      className="form-control"
                      required
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Weight (kg) *</label>
                    <input
                      type="number"
                      min="0.1"
                      max="150"
                      step="0.1"
                      className="form-control"
                      required
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Photo URL</label>
                  <input
                    type="url"
                    className="form-control"
                    value={formData.photo}
                    onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Pet</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserMyPets;
