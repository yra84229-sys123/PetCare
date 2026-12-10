import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="paw-footer">
      <div className="paw-footer-container">
        <div className="paw-footer-grid">
          {/* Top-Left: Brand & Socials */}
          <div className="paw-footer-brand">
            <Link to="/" className="paw-footer-logo">
              <i className="fas fa-paw" aria-hidden="true"></i>
              <span>PawBuddy</span>
            </Link>
            <p className="paw-footer-tagline">
              Your trusted companion in pet care. We help pet owners give their furry friends a
              happier, healthier life through love, care, and helpful advice.
            </p>
            <div className="paw-footer-socials">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <i className="fab fa-facebook-f" aria-hidden="true"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <i className="fab fa-instagram" aria-hidden="true"></i>
              </a>
              <a href="mailto:info@pawbuddy.com" aria-label="Email PawBuddy">
                <i className="far fa-envelope" aria-hidden="true"></i>
              </a>
            </div>
          </div>

          {/* Top-Right: Quick Links */}
          <div className="paw-footer-col">
            <h4>Quick Links</h4>
            <ul className="paw-footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/pet-care-tips">Pet Care Tips</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Bottom-Left: Our Services */}
          <div className="paw-footer-col">
            <h4>Our Services</h4>
            <ul className="paw-footer-links">
              <li><Link to="/services">Pet Grooming</Link></li>
              <li><Link to="/services">Vaccination</Link></li>
              <li><Link to="/services">Pet Boarding</Link></li>
              <li><Link to="/services">Dental Care</Link></li>
              <li><Link to="/services">Pet Training</Link></li>
            </ul>
          </div>

          {/* Bottom-Right: Contact Information */}
          <div className="paw-footer-col">
            <h4>Contact Information</h4>
            <ul className="paw-footer-contact">
              <li>
                <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                <span>123 Street 271, Sangkat Boeung Keng Kang, Phnom Penh, Cambodia</span>
              </li>
              <li>
                <i className="fas fa-phone-alt" aria-hidden="true"></i>
                <a href="tel:+85512345678">(+855) 12 345 678</a>
              </li>
              <li>
                <i className="far fa-envelope" aria-hidden="true"></i>
                <a href="mailto:info@pawbuddy.com">info@pawbuddy.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="paw-footer-bottom">
          <p>© 2026 PawBuddy Pet Care. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
