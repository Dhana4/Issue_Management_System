import React from 'react';

const steps = [
  { icon: 'fa-brain', title: 'Reads & Understands', desc: 'AI ingests the entire Ryan Global Handbook — every policy, threshold, workflow, and notification rule.' },
  { icon: 'fa-comments', title: 'Guides with Questions', desc: 'Asks smart, contextual questions based on the issue type — just like a conversation with an expert.' },
  { icon: 'fa-shield-alt', title: 'Enforces Policies', desc: 'Automatically applies 24-hour rule, calculates thresholds, and routes to the right teams.' },
  { icon: 'fa-paper-plane', title: 'Validates & Submits', desc: 'Validates every field, auto-notifies required parties, and submits a fully compliant report.' },
];

export default function Solution() {
  return (
    <section className="section solution-section" id="solution">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-green"><i className="fas fa-lightbulb" /> Our Solution</span>
          <h2 className="section-title">Meet <span className="gradient-text">PolicyPilot</span></h2>
          <p className="section-desc">An intelligent assistant that transforms the entire 50-page handbook into guided, interactive reporting.</p>
        </div>

        <div className="solution-flow">
          {steps.map((s, i) => (
            <React.Fragment key={s.title}>
              {i > 0 && <div className="flow-connector"><i className="fas fa-chevron-right" /></div>}
              <div className="flow-step">
                <div className="flow-number">{i + 1}</div>
                <div className="flow-icon"><i className={`fas ${s.icon}`} /></div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
