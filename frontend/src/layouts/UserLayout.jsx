
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';

const UserLayout = () => {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Check the logged-in user's session
  useEffect(() => {
    try {
      const token = sessionStorage.getItem('petcare_token');
      const userJson = sessionStorage.getItem('petcare_logged_in_user');

      if (!token || !userJson) {
        setUser(null);
        return;
      }

      const savedUser = JSON.parse(userJson);

      if (
        !savedUser?.id ||
        !savedUser?.email ||
        savedUser.status !== 'Active'
      ) {
        sessionStorage.removeItem('petcare_token');
        sessionStorage.removeItem('petcare_logged_in_user');
        setUser(null);
        return;
      }

      setUser(savedUser);
    } catch (error) {
      console.error('Unable to read user session:', error);

      sessionStorage.removeItem('petcare_token');
      sessionStorage.removeItem('petcare_logged_in_user');
      setUser(null);
    } finally {
      setChecking(false);
    }
  }, []);

  // Mark the session as loaded
  useEffect(() => {
    document.body.classList.add('session-loaded');

    return () => {
      document.body.classList.remove('session-loaded');
    };
  }, []);

  // Close the mobile sidebar after navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Track page scrolling
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };

    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  // Log out
  const handleLogout = async (event) => {
    event.preventDefault();

    if (!window.confirm('Are you sure you want to log out?')) {
      return;
    }

    try {
      const { default: api } = await import('../services/api');
      await api.post('/logout');
    } catch (error) {
      console.warn('Server logout could not be completed:', error);
    } finally {
      sessionStorage.removeItem('petcare_token');
      sessionStorage.removeItem('petcare_logged_in_user');

      navigate('/login', { replace: true });
    }
  };

  // Loading screen
  if (checking) {
    return (
      <div className="dashboard-shell-loading" aria-live="polite">
        <div className="dashboard-loading-card">
          <div className="dashboard-loading-icon">
            <i className="fas fa-paw"></i>
          </div>

          <h3>Preparing your account</h3>
          <p>Please wait while we load your dashboard.</p>
        </div>
      </div>
    );
  }

  // Require login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Keep administrators out of the user dashboard
  if (user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const initials = user.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'U';

  return (
    <div className="dashboard-wrapper">
      {/* Mobile sidebar backdrop */}
      <div
        className={`sidebar-backdrop ${isSidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'active' : ''}`}>
        <div className="sidebar-header">
          <NavLink to="/" className="logo">
            <span className="logo-paw">
              <i className="fas fa-paw"></i>
            </span>
            {' '}PawBuddy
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

        {/* User navigation */}
        <ul className="sidebar-menu">
          <li>
            <NavLink
              to="/user/dashboard"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-home"></i> Dashboard
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/user/pets"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-paw"></i> My Pets
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/user/bookings"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-calendar-alt"></i> My Bookings
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/user/profile"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-user-circle"></i> My Profile
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/user/settings"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <i className="fas fa-cog"></i> Settings
            </NavLink>
          </li>

          <li>
            <NavLink to="/services" className="sidebar-link">
              <i className="fas fa-concierge-bell"></i> Available Services
            </NavLink>
          </li>

          <li
            style={{
              marginTop: '12px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              paddingTop: '12px',
            }}
          >
            <NavLink to="/" className="sidebar-link">
              <i className="fas fa-globe"></i> Back to Website
            </NavLink>
          </li>
        </ul>

        {/* Sidebar footer */}
        <div className="sidebar-footer">
          <a
            href="#logout"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <header
          className={`dashboard-header ${isScrolled ? 'scrolled' : ''}`}
        >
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
              <h1 id="page-title">Welcome to Your Portal</h1>
              <p id="page-desc">
                Manage your pets, book services, and keep track of appointments.
              </p>
            </div>
          </div>

          <div className="user-profile-header">
            <div className="user-avatar-text">{initials}</div>

            <div className="user-info-text">
              <h4>{user.name}</h4>
              <span>{user.email}</span>
            </div>
          </div>
        </header>

        <div
          key={location.pathname}
          className="dashboard-page-transition"
        >
          <Outlet context={{ user }} />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;
