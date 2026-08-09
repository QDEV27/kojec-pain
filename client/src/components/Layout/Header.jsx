import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCompany } from '../../context/CompanyContext';
export default function Header() {
  const { company } = useCompany();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const LOGO_SRC = company?.logo || '/uploads/logo.png';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { to: '/', label: 'Trang chủ' },
    { to: '/gioi-thieu', label: 'Giới thiệu' },
    { to: '/san-pham', label: 'Sản phẩm' },
    { to: '/cong-trinh', label: 'Công trình' },
    { to: '/tin-tuc', label: 'Tin tức' },
    { to: '/phoi-mau', label: 'Phối màu & Dự toán' },
    { to: '/lien-he', label: 'Liên hệ' }
  ];

  return (
    <header className={scrolled ? 'scrolled' : ''}>
      <div className="navbar">
        <Link to="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src={LOGO_SRC}
            alt="Kojec Paint Logo"
            style={{ height: 45, display: 'block', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none';
              document.getElementById('header-logo-fallback').style.display = 'block';
            }}
          />
          <span
            id="header-logo-fallback"
            style={{
              display: 'none',
              fontFamily: 'var(--font-heading)',
              fontSize: 28,
              fontWeight: 800,
              color: '#363435',
              letterSpacing: '-0.5px',
            }}
          >
            K<span style={{ color: '#ED3137' }}>o</span>jec
          </span>
        </Link>

        <ul className={`nav-menu${menuOpen ? ' active' : ''}`}>
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`} />
        </button>
      </div>
      <div className="header-wave-border"></div>
    </header>
  );
}
