import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Shared UI state and smooth interaction helpers for Admin and User dashboards.
 */
export function useDashboardUI() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Smooth scroll-aware header state throttled with requestAnimationFrame
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 12);
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const handleLogout = useCallback(async (e) => {
    e.preventDefault();
    if (!window.confirm('Are you sure you want to log out?')) return;

    if (window.PetCareDB) {
      await window.PetCareDB.auth.logout();
    }
    localStorage.removeItem('petcare_logged_in_user');

    const wrapper = document.querySelector('.dashboard-wrapper');
    if (wrapper) {
      wrapper.style.opacity = '0';
      wrapper.style.transform = 'translate3d(0, 6px, 0)';
      wrapper.style.transition = 'opacity 0.25s ease-out, transform 0.25s ease-out';
    }
    setTimeout(() => navigate('/login'), 260);
  }, [navigate]);

  return {
    pathname: location.pathname,
    isSidebarOpen,
    isScrolled,
    toggleSidebar,
    closeSidebar,
    handleLogout
  };
}
