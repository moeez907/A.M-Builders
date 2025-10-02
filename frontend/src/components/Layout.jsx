import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import AMBuildersLogo from './AMBuildersLogo';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact' },
  { to: '/quote', label: 'Request a Quote' },
  { to: '/admin/login', label: 'Admin' },
];

const Layout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center" to="/" onClick={closeMenu}>
            <AMBuildersLogo size="small" className="me-2" />
            <span>AM Builders</span>
          </Link>
          <button 
            className="navbar-toggler" 
            type="button" 
            onClick={toggleMenu}
            aria-controls="navbarNav" 
            aria-expanded={isMenuOpen} 
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`} id="navbarNav">
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              {navItems.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink 
                    className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')} 
                    to={item.to} 
                    end
                    onClick={closeMenu}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
      <main style={{ minHeight: '80vh' }}>
        <Outlet />
      </main>
      <footer className="bg-dark text-light py-4 mt-5">
        <div className="container text-center">
          <div className="mb-2">&copy; {new Date().getFullYear()} AM Builders. All rights reserved.</div>
          <div>
            <a href="https://wa.me/923045494300" className="text-success me-3" target="_blank" rel="noopener noreferrer"><i className="bi bi-whatsapp"></i></a>
            <a href="#" className="text-info"><i className="bi bi-chat-dots"></i></a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Layout;
