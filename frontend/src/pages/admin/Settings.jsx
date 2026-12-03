import { useState } from 'react';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const AdminSettings = () => {
  useDashboardPageHeader('Settings', 'Configure clinic information, operating hours, and portal preferences.');

  const [settings, setSettings] = useState(() => DashboardStore.getAdminSettings());
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    DashboardStore.saveAdminSettings(settings);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="dashboard-main-grid user-dashboard-grid">
      <section className="dashboard-panel">
        <div className="panel-header">
          <h2>Clinic Details</h2>
          {savedBanner && <span className="badge badge-completed">Changes Saved</span>}
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Clinic / Brand Name *</label>
            <input
              type="text"
              className="form-control"
              required
              value={settings.clinicName}
              onChange={(e) => setSettings({ ...settings, clinicName: e.target.value })}
            />
          </div>

          <div className="modal-grid-2">
            <div className="form-group">
              <label>Contact Email *</label>
              <input
                type="email"
                className="form-control"
                required
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Contact Phone *</label>
              <input
                type="text"
                className="form-control"
                required
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Clinic Address *</label>
            <input
              type="text"
              className="form-control"
              required
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            />
          </div>

          <div className="modal-grid-2">
            <div className="form-group">
              <label>Opening Hours</label>
              <input
                type="text"
                className="form-control"
                value={settings.openingHours}
                onChange={(e) => setSettings({ ...settings, openingHours: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Default Currency</label>
              <select
                className="form-control"
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              >
                <option value="USD ($)">USD ($)</option>
                <option value="KHR (៛)">KHR (៛)</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary">Save Clinic Settings</button>
        </form>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <h2>Portal Automation & Rules</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={settings.allowOnlineBookings}
              onChange={(e) => {
                const next = { ...settings, allowOnlineBookings: e.target.checked };
                setSettings(next);
                DashboardStore.saveAdminSettings(next);
              }}
            />
            Allow customers to submit online appointment bookings
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={settings.allowAdoptionRequests}
              onChange={(e) => {
                const next = { ...settings, allowAdoptionRequests: e.target.checked };
                setSettings(next);
                DashboardStore.saveAdminSettings(next);
              }}
            />
            Enable customer adoption request submissions
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={settings.autoConfirmOrders}
              onChange={(e) => {
                const next = { ...settings, autoConfirmOrders: e.target.checked };
                setSettings(next);
                DashboardStore.saveAdminSettings(next);
              }}
            />
            Auto-mark new product orders as Processing
          </label>
        </div>
      </section>
    </div>
  );
};

export default AdminSettings;
