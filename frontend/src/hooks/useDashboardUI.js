import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

export function useDashboardUI() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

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

  const handleLogout = useCallback(async (event) => {
    event.preventDefault();

    if (!window.confirm('Are you sure you want to log out?')) return;

    const token = sessionStorage.getItem('petcare_token');

    try {
      if (token) {
        await api.post('/logout');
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
  }, [navigate]);

  return {
    pathname: location.pathname,
    isSidebarOpen,
    isScrolled,
    toggleSidebar,
    closeSidebar,
    handleLogout,
  };
}
