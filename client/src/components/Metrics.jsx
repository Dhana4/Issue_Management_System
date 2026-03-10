import React from 'react';

const metrics = [
  { value: '95%', label: 'Compliance Rate', sub: 'Up from 45% — a 111% improvement', color: 'green', offset: 13 },
  { value: '90%', label: 'On-Time Reports', sub: 'Up from 40% — SLA enforced automatically', color: 'blue', offset: 26 },
  { value: '100%', label: 'Complete Submissions', sub: 'Up from 30% — AI validates every field', color: 'purple', offset: 0 },
  { value: '1 day', label: 'Onboarding Time', sub: 'Down from 30+ days — instant guidance', color: 'orange', offset: 198 },
];

export default function Metrics() {
  return (
    <section className="section metrics-section" id="metrics">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-green"><i className="fas fa-chart-pie" /> Projected Impact</span>
          <h2 className="section-title">Measuring <span className="gradient-text">Success</span></h2>
        </div>
        <div className="metrics-grid">
          {metrics.map((m) => (
            <div className="metric-card" key={m.label}>
              <div className="metric-ring">
                <svg viewBox="0 0 100 100">
                  <circle className="ring-bg" cx="50" cy="50" r="42" />
                  <circle className={`ring-fill ring-fill-${m.color}`} cx="50" cy="50" r="42"
                    strokeDasharray="264" strokeDashoffset={m.offset} />
                </svg>
                <div className="metric-ring-value">{m.value}</div>
              </div>
              <h3>{m.label}</h3>
              <p>{m.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
