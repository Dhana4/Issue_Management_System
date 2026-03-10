import React, { useState, useEffect, useRef } from 'react';
import { useRole } from '../context/RoleContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role, setRole, roles } = useRole();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setRoleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = document.querySelectorAll('section[id]');
      let cur = 'hero';
      sections.forEach((s) => {
        if (window.scrollY >= s.offsetTop - 100) cur = s.id;
      });
      setActive(cur);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    ['hero', 'Home'], ['problem', 'Problem'], ['solution', 'Solution'],
    ['features', 'Features'], ['report', 'Report Issue'],
    ['dashboard', 'Dashboard'], ['issues', 'My Issues'],
  ];

  const go = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-container">
        <div className="nav-logo">
          <div className="logo-icon"><i className="fas fa-book-open" /></div>
          <span className="logo-text">Policy<span className="logo-ai">Pilot</span></span>
        </div>

        <div className={`nav-links${mobileOpen ? ' nav-links-open' : ''}`}>
          {links.map(([id, label]) => (
            <button key={id} className={`nav-link${active === id ? ' active' : ''}`} onClick={() => go(id)}>
              {label}
            </button>
          ))}
        </div>

        <button className="nav-cta" onClick={() => go('report')}>
          <i className="fas fa-flag" /> Report Issue
        </button>

        <div className="role-dropdown" ref={dropdownRef}>
          <button
            className="role-dropdown-trigger"
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            style={{ borderColor: roles[role].color }}
          >
            <i className={`fas ${roles[role].icon}`} style={{ color: roles[role].color }} />
            <span style={{ color: roles[role].color }}>{roles[role].label}</span>
            <i className={`fas fa-chevron-${roleDropdownOpen ? 'up' : 'down'} role-chevron`} />
          </button>
          {roleDropdownOpen && (
            <div className="role-dropdown-menu">
              {Object.entries(roles).map(([key, r]) => (
                <button
                  key={key}
                  className={`role-dropdown-item${role === key ? ' role-item-active' : ''}`}
                  onClick={() => { setRole(key); setRoleDropdownOpen(false); }}
                >
                  <i className={`fas ${r.icon}`} style={{ color: r.color }} />
                  <span>{r.label}</span>
                  {role === key && <i className="fas fa-check role-check" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>
          <i className={`fas fa-${mobileOpen ? 'times' : 'bars'}`} />
        </button>
      </div>
    </nav>
  );
}
