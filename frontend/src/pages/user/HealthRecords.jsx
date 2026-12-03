import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const UserHealthRecords = () => {
  const { user } = useOutletContext();
  useDashboardPageHeader('Health Records', 'Track vaccinations, checkups, dental visits, and upcoming due dates.');

  const [pets, setPets] = useState([]);
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      let myPets = [];
      if (window.PetCareDB && user) {
        try {
          const owners = await window.PetCareDB.owners.getAll();
          const currentOwner = owners.find((o) => o.email?.toLowerCase() === user.email?.toLowerCase());
          if (currentOwner) {
            const allPets = await window.PetCareDB.pets.getAll();
            myPets = allPets.filter((p) => p.ownerId === currentOwner.id);
          }
        } catch (err) {
          console.error('Error loading pet health context', err);
        }
      }
      setPets(myPets);

      const allRecords = DashboardStore.healthRecords.getAll();
      const petIds = new Set(myPets.map((p) => p.id));
      const userRecords = allRecords.filter(
        (r) => !r.ownerEmail || r.ownerEmail.toLowerCase() === user.email.toLowerCase() || petIds.has(r.petId)
      );
      setRecords(userRecords);
    };
    loadData();
  }, [user]);

  const filteredRecords = records.filter((r) => {
    const matchesSearch = `${r.petName} ${r.title} ${r.vetName} ${r.notes}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter ? r.recordType === typeFilter : true;
    return matchesSearch && matchesType;
  });

  const upcomingCount = records.filter((r) => r.nextDueDate && new Date(r.nextDueDate) >= new Date()).length;
  const vaccineCount = records.filter((r) => r.recordType === 'Vaccination').length;

  return (
    <>
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><i className="fas fa-notes-medical"></i></div>
          <div className="stat-info">
            <h3>{records.length}</h3>
            <p>Total Records</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><i className="fas fa-syringe"></i></div>
          <div className="stat-info">
            <h3>{vaccineCount}</h3>
            <p>Vaccinations</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><i className="fas fa-calendar-check"></i></div>
          <div className="stat-info">
            <h3>{upcomingCount}</h3>
            <p>Upcoming Boosters</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><i className="fas fa-paw"></i></div>
          <div className="stat-info">
            <h3>{pets.length}</h3>
            <p>Registered Pets</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <div className="action-bar">
            <div className="search-bar">
              <i className="fas fa-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search by pet name, treatment, or veterinarian..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="filter-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">All Record Types</option>
              <option value="Vaccination">Vaccination</option>
              <option value="Checkup">Checkup</option>
              <option value="Dental">Dental</option>
              <option value="Medication">Medication</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Pet</th>
                <th>Type</th>
                <th>Treatment / Summary</th>
                <th>Veterinarian</th>
                <th>Visit Date</th>
                <th>Next Due</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No matching health records found.</td></tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td><strong>{rec.petName}</strong></td>
                    <td><span className="badge badge-confirmed">{rec.recordType}</span></td>
                    <td>{rec.title}</td>
                    <td>{rec.vetName}</td>
                    <td>{rec.date}</td>
                    <td>
                      {rec.nextDueDate ? (
                        <span className="badge badge-pending">{rec.nextDueDate}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td className="table-actions">
                      <button type="button" className="btn-icon view" title="View Notes" onClick={() => setSelectedRecord(rec)}>
                        <i className="fas fa-eye"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedRecord && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Health Record Details</h3>
              <button type="button" className="modal-close" onClick={() => setSelectedRecord(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gap: '12px' }}>
                <p><strong>Pet:</strong> {selectedRecord.petName}</p>
                <p><strong>Type:</strong> {selectedRecord.recordType}</p>
                <p><strong>Treatment:</strong> {selectedRecord.title}</p>
                <p><strong>Veterinarian:</strong> {selectedRecord.vetName}</p>
                <p><strong>Visit Date:</strong> {selectedRecord.date}</p>
                <p><strong>Next Due Date:</strong> {selectedRecord.nextDueDate || 'None scheduled'}</p>
                <div style={{ padding: '14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-light)' }}>
                  <strong>Clinical Notes:</strong>
                  <p style={{ marginTop: '6px', color: 'var(--text-muted)' }}>{selectedRecord.notes || 'No notes recorded.'}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-primary" onClick={() => setSelectedRecord(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserHealthRecords;
