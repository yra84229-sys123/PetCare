import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { searchSite } from '../data/siteSearchIndex';

const Header = () => {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = sessionStorage.getItem('petcare_token');
    const userJson = sessionStorage.getItem('petcare_logged_in_user');
    if (token && userJson) {
      try {
        setLoggedInUser(JSON.parse(userJson));
      } catch (e) {
        console.error('Failed to parse user', e);
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = searchSite(searchQuery);

  const handleSelectResult = (path) => {
    setIsSearchOpen(false);
    setIsMenuOpen(false);
    setSearchQuery('');
    navigate(path);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelectResult(results[0].path);
    }
  };

  return (
    <header className="app-header">
      <div className="header-container">
        <div className="header-left">
          <div
            className="hamburger"
            id="nav-hamburger"
            onClick={() => setIsMenuOpen(true)}
          >
            <i className="fas fa-bars"></i>
          </div>
          <Link to="/" className="logo header-logo">
            <span className="logo-text">PAWBUDDY</span>
            <span className="logo-subtext-container">
              <span className="logo-line"></span>
              <span className="logo-subtext">OF PHNOM PENH </span>
              <span className="logo-line"></span>
            </span>
          </Link>
        </div>

        <div className="header-center" ref={searchWrapRef}>
          <div className="header-search-wrap">
            <form className="header-search" onSubmit={handleSearchSubmit} role="search">
              <input
                type="search"
                value={searchQuery}
                placeholder="Search"
                aria-label="Search PawBuddy services, tips, and pages"
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsSearchOpen(false);
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="header-search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                >
                  <i className="fas fa-times"></i>
                </button>
              )}
              <button type="submit" aria-label="Search">
                <i className="fas fa-search"></i>
              </button>
            </form>

            {isSearchOpen && searchQuery.trim() && (
              <div className="header-search-dropdown" role="listbox" aria-label="Search results">
                {results.length === 0 ? (
                  <div className="header-search-empty">
                    No matching services, tips, or pages for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  results.map((item) => (
                    <button
                      key={`${item.type}-${item.title}`}
                      type="button"
                      className="header-search-item"
                      onClick={() => handleSelectResult(item.path)}
                    >
                      <div className="header-search-item-main">
                        <strong>{item.title}</strong>
                        <span>{item.subtitle}</span>
                      </div>
                      <span className="header-search-badge">{item.type}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <div className="header-right">
          {loggedInUser ? (
            <Link to={loggedInUser.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} className="header-icon-link">
              <i className="far fa-user"></i> <span>Account</span>
            </Link>
          ) : (
            <Link to="/login" className="header-icon-link">
              <i className="far fa-user"></i> <span>Account</span>
            </Link>
          )}
        </div>
      </div>

      <div
        className={`secondary-nav-container ${isMenuOpen ? 'active' : ''}`}
        onClick={() => setIsMenuOpen(false)}
      >
        <ul
          className={`secondary-nav nav-links ${isMenuOpen ? 'active' : ''}`}
          id="nav-menu"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="nav-menu-close"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Close menu"
          >
            <i className="fas fa-times"></i>
          </button>

          <li className="mobile-drawer-search">
            <form className="header-search" onSubmit={handleSearchSubmit} role="search">
              <input
                type="search"
                value={searchQuery}
                placeholder="Search services, tips..."
                aria-label="Search PawBuddy"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" aria-label="Search">
                <i className="fas fa-search"></i>
              </button>
            </form>
            {searchQuery.trim() && results.length > 0 && (
              <div className="mobile-search-results">
                {results.slice(0, 4).map((item) => (
                  <button
                    key={`mob-${item.type}-${item.title}`}
                    type="button"
                    className="header-search-item"
                    onClick={() => handleSelectResult(item.path)}
                  >
                    <div className="header-search-item-main">
                      <strong>{item.title}</strong>
                    </div>
                    <span className="header-search-badge">{item.type}</span>
                  </button>
                ))}
              </div>
            )}
          </li>

          <li><NavLink to="/" end onClick={() => setIsMenuOpen(false)}>Home</NavLink></li>
          <li><NavLink to="/services" onClick={() => setIsMenuOpen(false)}>Services</NavLink></li>
          <li><NavLink to="/about" onClick={() => setIsMenuOpen(false)}>About us</NavLink></li>
          <li><NavLink to="/location" onClick={() => setIsMenuOpen(false)}>Location &amp; hours</NavLink></li>
          <li><NavLink to="/pet-care-tips" onClick={() => setIsMenuOpen(false)}>Pet Care Tips</NavLink></li>
          <li><NavLink to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</NavLink></li>
        </ul>
      </div>
    </header>
  );
};

export default Header;
