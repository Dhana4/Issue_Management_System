import React from 'react';

const cards = [
  { icon: 'fa-clock', cls: 'green', title: '24-Hour Rule Enforcement', desc: 'Automatically calculates SLA deadlines and alerts users when they\'re approaching or past the 24-hour reporting window.' },
  { icon: 'fa-route', cls: 'purple', title: 'Smart Routing', desc: 'Auto-routes reports to the correct department, manager, and compliance officer based on issue type and severity.' },
  { icon: 'fa-graduation-cap', cls: 'orange', title: 'Real-Time Education', desc: 'Shows relevant handbook sections inline so employees learn policies while reporting. Reduces onboarding from 30 days to instant.' },
  { icon: 'fa-bell', cls: 'blue', title: 'Auto Notifications', desc: 'Identifies and notifies all required stakeholders automatically — no more missed notifications or wrong escalation paths.' },
  { icon: 'fa-check-double', cls: 'teal', title: 'Pre-Submit Validation', desc: 'Validates every field against handbook rules before submission. Catches errors, missing data, and policy violations in real-time.' },
  { icon: 'fa-chart-bar', cls: 'red', title: 'Threshold Calculator', desc: 'Automatically determines materiality thresholds and severity levels based on division, issue type, and financial impact.' },
];

export default function Features() {
  return (
    <section className="section features-section" id="features">
      <div className="container">
        <div className="section-header">
          <span className="section-badge"><i className="fas fa-star" /> Key Features</span>
          <h2 className="section-title">Intelligent <span className="gradient-text">Capabilities</span></h2>
        </div>

        <div className="features-grid">
          {/* Large featured card */}
          <div className="feature-card feature-card-large">
            <div>
              <div className="feature-icon-wrap"><i className="fas fa-robot" /></div>
              <h3>Conversational AI Guidance</h3>
              <p>Natural language interaction that understands context. The AI asks follow-up questions based on your answers, just like talking to a knowledgeable colleague.</p>
            </div>
            <div className="feature-preview">
              <div className="chat-bubble chat-ai"><i className="fas fa-robot" /> What type of service issue would you like to report?</div>
              <div className="chat-bubble chat-user">Data processing delay in Tax division</div>
              <div className="chat-bubble chat-ai"><i className="fas fa-robot" /> Got it! Per Handbook §4.2, data processing delays require reporting within 24 hours. When did you first notice this?</div>
            </div>
          </div>

          {cards.map((c) => (
            <div className="feature-card" key={c.title}>
              <div className={`feature-icon-wrap feature-icon-${c.cls}`}><i className={`fas ${c.icon}`} /></div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
