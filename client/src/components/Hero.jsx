import React, { useEffect, useRef } from 'react';

export default function Hero() {
  const statsRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.querySelectorAll('.stat-number').forEach((el) => {
              const target = parseInt(el.dataset.target, 10);
              let current = 0;
              const step = target / 120;
              const timer = setInterval(() => {
                current += step;
                if (current >= target) { el.textContent = target; clearInterval(timer); }
                else el.textContent = Math.floor(current);
              }, 16);
            });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section className="hero" id="hero">
      <div className="hero-bg-effects">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
        <div className="grid-overlay" />
      </div>

      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title animate-in">
            Your <span className="gradient-text">AI-Powered</span><br />Handbook Companion
          </h1>
          <p className="hero-subtitle animate-in">
            An intelligent copilot that reads the entire Ryan Global Handbook and guides
            employees through compliant issue reporting — in real-time.
          </p>
          <p className="hero-tagline animate-in">
            <i className="fas fa-quote-left" />{' '}
            Like having a veteran employee sitting next to you, explaining how to report issues correctly.{' '}
            <i className="fas fa-quote-right" />
          </p>
          <div className="hero-actions animate-in">
            <button className="btn btn-primary btn-lg" onClick={() => go('report')}>
              <i className="fas fa-flag" /> Report an Issue
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => go('problem')}>
              <i className="fas fa-info-circle" /> Learn More
            </button>
          </div>

          <div className="hero-stats animate-in" ref={statsRef}>
            {[
              ['50', 'pg', 'Handbook Analyzed'],
              ['95', '%', 'Compliance Rate'],
              ['24', 'hr', 'SLA Enforced'],
              ['2', 'min', 'Avg Report Time'],
            ].map(([target, suffix, label], i) => (
              <React.Fragment key={label}>
                {i > 0 && <div className="hero-stat-divider" />}
                <div className="hero-stat">
                  <span className="stat-number" data-target={target}>0</span>
                  <span className="stat-suffix">{suffix}</span>
                  <span className="stat-label">{label}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="hero-visual animate-in">
          <div className="floating-card card-handbook">
            <div className="card-icon"><i className="fas fa-book" /></div>
            <div className="card-label">50-Page Handbook</div>
            <div className="card-arrow"><i className="fas fa-arrow-right" /></div>
          </div>
          <div className="ai-brain">
            <div className="brain-ring ring-1" />
            <div className="brain-ring ring-2" />
            <div className="brain-ring ring-3" />
            <div className="brain-core">
              <i className="fas fa-brain" />
              <span>PolicyPilot</span>
            </div>
          </div>
          <div className="floating-card card-output">
            <div className="card-icon"><i className="fas fa-check-circle" /></div>
            <div className="card-label">Compliant Report</div>
          </div>
          <div className="floating-particle p1"><i className="fas fa-shield-alt" /></div>
          <div className="floating-particle p2"><i className="fas fa-bell" /></div>
          <div className="floating-particle p3"><i className="fas fa-route" /></div>
          <div className="floating-particle p4"><i className="fas fa-clock" /></div>
        </div>
      </div>

      <div className="scroll-indicator">
        <div className="mouse"><div className="mouse-wheel" /></div>
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
