import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="nav-logo">
              <div className="logo-icon"><i className="fas fa-book-open" /></div>
              <span className="logo-text">Policy<span className="logo-ai">Pilot</span></span>
            </div>
            <p>Transforming compliance through intelligent automation.</p>
          </div>
          <div className="footer-info">
            <p>Built for Ryan Global</p>
            <p className="footer-team">Team Innovation — Turning 50 pages into 2-minute reports</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
