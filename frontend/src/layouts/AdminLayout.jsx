
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDashboardUI } from '../hooks/useDashboardUI';

const AdminLayout = () => {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const {
    pathname,
    isSidebarOpen,
    isScrolled,
    toggleSidebar,
    closeSidebar,
  } = useDashboardUI();

  // Fix dashboard visibility after refresh
  useEffect(() => {
    document.body.classList.add('session-loaded');

    return () => {
      document.body.classList.remove('session-loaded');
    };
  }, []);

  // Check authentication
  useEffect(() => {
    try {
      const token = sessionStorage.getItem('petcare_token');
      const userJson = sessionStorage.getItem('petcare_logged_in_user');

      if (!token || !userJson) {
        setUser(null);
        setChecking(false);
        return;
      }

      const savedUser = JSON.parse(userJson);

      if (
        !savedUser ||
        !savedUser.id ||
        !savedUser.email ||
        savedUser.status !== 'Active'
      ) {
        sessionStorage.removeItem('petcare_token');
        sessionStorage.removeItem('petcare_logged_in_user');
        setUser(null);
        setChecking(false);
        return;
      }

      setUser(savedUser);
    } catch (error) {
      console.error('Failed to check admin session:', error);
      sessionStorage.removeItem('petcare_token');
      sessionStorage.removeItem('petcare_logged_in_user');
      setUser(null);
    } finally {
      setChecking(false);
    }
  }, []);

  // Logout
  const handleLogout = async (event) => {
    event.preventDefault();

    if (!window.confirm('Are you sure you want to log out?')) {
      return;
    }

    const token = sessionStorage.getItem('petcare_token');

    try {
      if (token) {
        await fetch('http://127.0.0.1:8000/api/logout', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      sessionStorage.removeItem('petcare_token');
      sessionStorage.removeItem('petcare_logged_in_user');
      localStorage.removeItem('petcare_token');
      localStorage.removeItem('petcare_logged_in_user');

      navigate('/login', { replace: true });
    }
  };

  if (checking) {
    return (
      <div className="dashboard-shell-loading" aria-live="polite">
        <div className="dashboard-loading-card">
          <div className="dashboard-loading-icon">
            <i className="fas fa-paw"></i>
          </div>
          <h3>Preparing your workspace</h3>
          <p>Please wait while we load the admin dashboard.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <NavigateToLogin />;
  }

  if (user.role !== 'admin') {
    return <NavigateToUserDashboard />;
  }

  const initials = user.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'AM';

  return (
    <div className="dashboard-wrapper admin-theme">
      <div
        className={`sidebar-backdrop ${isSidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isSidebarOpen ? 'active' : ''}`}>
        <div className="sidebar-header">
          <NavLink to="/" className="logo">
            <span className="logo-paw">
              <i className="fas fa-paw"></i>
            </span>
            PawBuddy
          </NavLink>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <ul className="sidebar-menu">
          <li>
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-chart-line"></i>
              Dashboard
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/admin/pets"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-dog"></i>
              Manage Pets
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/admin/owners"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-users"></i>
              Manage Owners
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/admin/bookings"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-calendar-alt"></i>
              Manage Bookings
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/admin/messages"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-envelope"></i>
              View Messages
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-user-shield"></i>
              Manage Users
            </NavLink>
          </li>

          <li
            style={{
              marginTop: '15px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              paddingTop: '15px',
            }}
          >
            <NavLink to="/" className="sidebar-link">
              <i className="fas fa-globe"></i>
              Back to Website
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-footer">
          <a
            href="/login"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </a>
        </div>
      </aside>

      <main className="main-content">
        <header className={`dashboard-header ${isScrolled ? 'scrolled' : ''}`}>
          <div className="dashboard-title">
            <button
              type="button"
              className="btn-icon dashboard-hamburger"
              onClick={toggleSidebar}
              aria-label="Open menu"
            >
              <i className="fas fa-bars"></i>
            </button>

            <div>
              <h1 id="page-title">System Overview</h1>
              <p id="page-desc">
                Welcome back to your administration command center.
              </p>
            </div>
          </div>

          <div className="user-profile-header">
            <div className="user-avatar-text">{initials}</div>
            <div className="user-info-text">
              <h4>{user.name}</h4>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <div key={pathname} className="dashboard-page-transition">
          <Outlet context={{ user }} />
        </div>
      </main>
    </div>
  );
};

function NavigateToLogin() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/login', { replace: true });
  }, [navigate]);

  return null;
}

function NavigateToUserDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/user/dashboard', { replace: true });
  }, [navigate]);

  return null;
}

export default AdminLayout;
