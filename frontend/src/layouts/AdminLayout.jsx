import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDashboardUI } from '../hooks/useDashboardUI';

const AdminLayout = () => {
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
        const sessionUser = await window.PetCareDB.auth.checkSession(["admin"]);
        if (sessionUser) {
          setUser(sessionUser);
        } else {
          // If not an admin, they shouldn't be here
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
        <h3>Preparing your workspace</h3>
        <p>Please wait while we load the admin dashboard.</p>
      </div>
    </div>
  );

  const initials = user.name ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2) : "AM";

  return (
    <div className="dashboard-wrapper admin-theme">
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
            <NavLink to="/admin/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-chart-line"></i> Dashboard Overview
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/pets" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-dog"></i> Manage Pets
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/owners" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-users"></i> Manage Owners
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-calendar-alt"></i> Manage Bookings
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/services" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-concierge-bell"></i> Manage Services
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/products" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-box-open"></i> Manage Products
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/orders" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-shopping-cart"></i> Manage Orders
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/messages" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-envelope"></i> Manage Messages
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-user-shield"></i> Manage Users
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/reports" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-chart-pie"></i> Reports &amp; Analytics
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <i className="fas fa-cog"></i> Settings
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

      {/* Main Content Container */}
      <main className="main-content">
        <header className={`dashboard-header ${isScrolled ? 'scrolled' : ''}`}>
          <div className="dashboard-title">
            <button type="button" className="btn-icon dashboard-hamburger" onClick={toggleSidebar} aria-label="Open menu">
              <i className="fas fa-bars"></i>
            </button>
            <div>
              <h1 id="page-title">System Overview</h1>
              <p id="page-desc">Welcome back to your administration command center.</p>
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

export default AdminLayout;
