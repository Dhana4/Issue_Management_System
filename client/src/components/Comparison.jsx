import React from 'react';

const before = [
  '3 basic fields, no guidance',
  '45% compliance rate',
  '60% late submissions',
  '70% missing critical info',
  '30+ days employee onboarding',
  'Manual notification tracking',
  'No threshold guidance',
  'Policy violations common',
];

const after = [
  'AI-guided smart form builder',
  '95%+ compliance rate',
  'SLA enforcement built-in',
  '100% complete submissions',
  'Instant onboarding — Day 1 ready',
  'Auto-notifications to all parties',
  'Real-time threshold calculations',
  'Policy violations prevented',
];

export default function Comparison() {
  return (
    <section className="section comparison-section" id="comparison">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-green"><i className="fas fa-exchange-alt" /> Before &amp; After</span>
          <h2 className="section-title">The <span className="gradient-text">Transformation</span></h2>
        </div>
        <div className="comparison-grid">
          <div className="comparison-card comparison-before">
            <div className="comparison-label">BEFORE — Current System</div>
            <div className="comparison-items">
              {before.map((t) => (
                <div className="comp-item comp-bad" key={t}><i className="fas fa-times-circle" /> {t}</div>
              ))}
            </div>
          </div>
          <div className="comparison-vs">VS</div>
          <div className="comparison-card comparison-after">
            <div className="comparison-label">AFTER — PolicyPilot</div>
            <div className="comparison-items">
              {after.map((t) => (
                <div className="comp-item comp-good" key={t}><i className="fas fa-check-circle" /> {t}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
