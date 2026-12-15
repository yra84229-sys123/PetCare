
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useDashboardPageHeader } from '../../hooks/useDashboardPageHeader';
import { DashboardStore } from '../../services/dashboardStore';

const UserSettings = () => {
  const { user } = useOutletContext();

  useDashboardPageHeader(
    'Settings',
    'Customize your communication preferences, clinic branch, and account security.'
  );

  const [settings, setSettings] = useState(() =>
    DashboardStore.getUserSettings(user?.email)
  );
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setSettings(DashboardStore.getUserSettings(user?.email));
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    DashboardStore.saveUserSettings(user?.email, settings);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="dashboard-main-grid user-dashboard-grid">
      <section className="dashboard-panel">
        <div className="panel-header">
          <h2>Notification & Clinic Preferences</h2>
          {savedBanner && (
            <span className="badge badge-completed">Saved</span>
          )}
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Preferred Clinic Branch</label>
            <select
              className="form-control"
              value={settings.preferredBranch}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  preferredBranch: e.target.value,
                })
              }
            >
              <option value="Phnom Penh Main Clinic">
                Phnom Penh Main Clinic (Street 271)
              </option>
              <option value="Toul Kork Care Center">
                Toul Kork Care Center
              </option>
              <option value="Chroy Changvar Grooming Hub">
                Chroy Changvar Grooming Hub
              </option>
            </select>
          </div>

          <div className="form-group">
            <label>Preferred Contact Method</label>
            <select
              className="form-control"
              value={settings.preferredContactMethod}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  preferredContactMethod: e.target.value,
                })
              }
            >
              <option value="Email">Email</option>
              <option value="Phone Call">Phone Call</option>
              <option value="SMS">SMS</option>
            </select>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginBottom: '24px',
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              <input
                type="checkbox"
                checked={settings.emailBookingReminders}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailBookingReminders: e.target.checked,
                  })
                }
              />
              Appointment booking reminders
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              <input
                type="checkbox"
                checked={settings.emailOrderUpdates}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailOrderUpdates: e.target.checked,
                  })
                }
              />
              Product order & delivery updates
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              <input
                type="checkbox"
                checked={settings.healthDueAlerts}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    healthDueAlerts: e.target.checked,
                  })
                }
              />
              Vaccination & health due-date alerts
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              <input
                type="checkbox"
                checked={settings.promotionalOffers}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    promotionalOffers: e.target.checked,
                  })
                }
              />
              Seasonal wellness tips & promotions
            </label>
          </div>

          <button type="submit" className="btn-primary">
            Save Preferences
          </button>
        </form>
      </section>

      <section className="dashboard-panel">
        <div className="panel-header">
          <h2>Account & Security</h2>
        </div>

        <div
          style={{
            padding: '20px',
            backgroundColor: 'var(--bg-light)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '20px',
          }}
        >
          <p style={{ marginBottom: '10px' }}>
            <strong>Account Name:</strong> {user.name}
          </p>

          <p style={{ marginBottom: '10px' }}>
            <strong>Email:</strong> {user.email}
          </p>

          <p style={{ marginBottom: 0 }}>
            <strong>Role:</strong>{' '}
            <span className="badge badge-confirmed">
              {user.role || 'user'}
            </span>
          </p>
        </div>
      </section>
    </div>
  );
};

export default UserSettings;
