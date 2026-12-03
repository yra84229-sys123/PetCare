import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDashboardUI } from '../hooks/useDashboardUI';

const UserLayout = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const {
    pathname,
    isSidebarOpen,
    isScrolled,
    toggleSidebar,
    closeSidebar,
    handleLogout
  } = useDashboardUI();

  useEffect(() => {
    const checkSession = async () => {
      if (window.PetCareDB) {
        const sessionUser = await window.PetCareDB.auth.checkSession(["user", "admin"]);
        if (sessionUser) {
          setUser(sessionUser);
        } else {
          navigate('/login');
        }
      }
    };
    checkSession();
  }, [navigate]);

  if (!user) return (
    <div className="dashboard-shell-loading" aria-live="polite">
      <div className="dashboard-loading-card">
        <div className="dashboard-loading-icon"><i className="fas fa-paw"></i></div>
        <h3>Preparing your account</h3>
        <p>Please wait while we load your dashboard.</p>
      </div>
    </div>
  );

  const initials = user.name ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2) : "U";

  return (
    <div className="dashboard-wrapper">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${isSidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isSidebarOpen ? 'active' : ''}`}>
        <div className="sidebar-header">
          <NavLink to="/" className="logo">
            <span className="logo-paw"><i className="fas fa-paw"></i></span> PawBuddy
          </NavLink>
          <button type="button" className="sidebar-close" onClick={closeSidebar} aria-label="Close menu">
            <i className="fas fa-times"></i>
          </button>
        </div>
        <ul className="sidebar-menu">
          <li>
            <NavLink to="/user/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-home"></i> Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/pets" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-paw"></i> My Pets
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-calendar-alt"></i> My Bookings
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/health-records" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-notes-medical"></i> Health Records
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/adoptions" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-heart"></i> Adoption Requests
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/orders" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-shopping-bag"></i> My Orders
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/notifications" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-bell"></i> Notifications
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-user-circle"></i> My Profile
            </NavLink>
          </li>
          <li>
            <NavLink to="/user/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-cog"></i> Settings
            </NavLink>
          </li>
          <li>
            <NavLink to="/services" className="sidebar-link">
              <i className="fas fa-concierge-bell"></i> Available Services
            </NavLink>
          </li>
          <li style={{ marginTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px' }}>
            <NavLink to="/" className="sidebar-link">
              <i className="fas fa-globe"></i> Back to Website
            </NavLink>
          </li>
        </ul>
        <div className="sidebar-footer">
          <a href="#" className="sidebar-logout" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className={`dashboard-header ${isScrolled ? 'scrolled' : ''}`}>
          <div className="dashboard-title">
            <button type="button" className="btn-icon dashboard-hamburger" onClick={toggleSidebar} aria-label="Open menu">
              <i className="fas fa-bars"></i>
            </button>
            <div>
              <h1 id="page-title">Welcome to Your Portal</h1>
              <p id="page-desc">Manage your pets, book services, and keep track of appointments.</p>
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

        <div key={pathname} className="dashboard-page-transition">
          <Outlet context={{ user }} />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;
