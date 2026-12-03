import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const ADOPTABLE_PETS = [
  'Luna (Domestic Shorthair)',
  'Max (Golden Retriever Mix)',
  'Mochi (Corgi)',
  'Coco (Siamese Cat)',
  'Rocky (Beagle)'
];

const UserAdoptionRequests = () => {
  const { user } = useOutletContext();
  useDashboardPageHeader('Adoption Requests', 'Apply to adopt a loving companion and monitor your application status.');

  const [requests, setRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    petName: ADOPTABLE_PETS[0],
    species: 'Cat',
    livingSituation: 'Apartment',
    reason: ''
  });

  const loadRequests = () => {
    const all = DashboardStore.adoptions.getAll();
    const mine = all.filter(
      (a) => a.applicantEmail?.toLowerCase() === user.email?.toLowerCase() || a.userId === 'demo'
    );
    setRequests(mine);
  };

  useEffect(() => {
    loadRequests();
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    DashboardStore.adoptions.create({
      userId: user.id || user.email,
      applicantName: user.name,
      applicantEmail: user.email,
      petName: formData.petName,
      species: formData.species,
      livingSituation: formData.livingSituation,
      reason: formData.reason.trim(),
      status: 'Pending',
      date: new Date().toISOString().split('T')[0]
    });

    DashboardStore.notifications.create({
      userId: user.email,
      title: 'Adoption Request Submitted',
      message: `Your adoption application for ${formData.petName} is now Pending review.`,
      type: 'system',
      read: false,
      createdAt: new Date().toISOString().split('T')[0]
    });

    setIsModalOpen(false);
    setFormData({ petName: ADOPTABLE_PETS[0], species: 'Cat', livingSituation: 'Apartment', reason: '' });
    loadRequests();
    alert('Adoption request submitted!');
  };

  const handleWithdraw = (id) => {
    if (!window.confirm('Withdraw this adoption request?')) return;
    DashboardStore.adoptions.delete(id);
    loadRequests();
  };

  const filtered = requests.filter((r) =>
    `${r.id} ${r.petName} ${r.species} ${r.status}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <section className="dashboard-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <i className="fas fa-heart"></i> New Adoption Request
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
                placeholder="Search adoption requests by pet or status..."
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
                <th>Request ID</th>
                <th>Pet</th>
                <th>Species</th>
                <th>Living Space</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0' }}>No adoption requests yet.</td></tr>
              ) : (
                filtered.map((req) => {
                  let badgeClass = 'badge-pending';
                  if (req.status === 'Approved') badgeClass = 'badge-completed';
                  if (req.status === 'Under Review') badgeClass = 'badge-confirmed';
                  if (req.status === 'Declined') badgeClass = 'badge-cancelled';

                  return (
                    <tr key={req.id}>
                      <td><strong style={{ color: 'var(--primary)' }}>{req.id}</strong></td>
                      <td><strong>{req.petName}</strong></td>
                      <td>{req.species}</td>
                      <td>{req.livingSituation}</td>
                      <td>{req.date}</td>
                      <td><span className={`badge ${badgeClass}`}>{req.status}</span></td>
                      <td className="table-actions">
                        {(req.status === 'Pending' || req.status === 'Under Review') && (
                          <button type="button" className="btn-icon delete" title="Withdraw" onClick={() => handleWithdraw(req.id)}>
                            <i className="fas fa-times-circle"></i>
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
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Submit Adoption Application</h3>
              <button type="button" className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Select Pet to Adopt *</label>
                  <select
                    className="form-control"
                    value={formData.petName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({
                        ...formData,
                        petName: val,
                        species: val.includes('Cat') || val.includes('Shorthair') ? 'Cat' : 'Dog'
                      });
                    }}
                  >
                    {ADOPTABLE_PETS.map((pet) => (
                      <option key={pet} value={pet}>{pet}</option>
                    ))}
                  </select>
                </div>

                <div className="modal-grid-2">
                  <div className="form-group">
                    <label>Species</label>
                    <input type="text" className="form-control" readOnly value={formData.species} />
                  </div>
                  <div className="form-group">
                    <label>Home Environment *</label>
                    <select
                      className="form-control"
                      value={formData.livingSituation}
                      onChange={(e) => setFormData({ ...formData, livingSituation: e.target.value })}
                    >
                      <option value="Apartment">Apartment / Condo</option>
                      <option value="House with Yard">House with Yard</option>
                      <option value="Townhouse">Townhouse</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Why would you like to adopt this pet? *</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    required
                    placeholder="Share your pet care experience and daily schedule..."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserAdoptionRequests;
