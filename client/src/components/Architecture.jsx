import React from 'react';

const layers = [
  { label: 'User Layer', color: 'blue', nodes: [
    { icon: 'fa-user', text: 'Employee Portal' },
    { icon: 'fa-mobile-alt', text: 'Mobile Interface' },
  ]},
  { label: 'AI Layer', color: 'purple', nodes: [
    { icon: 'fa-brain', text: 'PolicyPilot Engine' },
    { icon: 'fa-book-reader', text: 'Handbook RAG' },
    { icon: 'fa-cog', text: 'Policy Rules Engine' },
  ]},
  { label: 'Service Layer', color: 'green', nodes: [
    { icon: 'fa-bell', text: 'Notification Service' },
    { icon: 'fa-route', text: 'Routing Engine' },
    { icon: 'fa-check-circle', text: 'Validation Service' },
    { icon: 'fa-calculator', text: 'Threshold Engine' },
  ]},
  { label: 'Data Layer', color: 'teal', nodes: [
    { icon: 'fa-database', text: 'Report Database' },
    { icon: 'fa-vector-square', text: 'Handbook Vectors' },
    { icon: 'fa-history', text: 'Audit Trail' },
  ]},
];

export default function Architecture() {
  return (
    <section className="section arch-section" id="architecture">
      <div className="container">
        <div className="section-header">
          <span className="section-badge"><i className="fas fa-cogs" /> How It Works</span>
          <h2 className="section-title">Technical <span className="gradient-text">Architecture</span></h2>
        </div>
        <div className="arch-diagram">
          {layers.map((layer, i) => (
            <React.Fragment key={layer.label}>
              {i > 0 && <div className="arch-connector-v"><i className="fas fa-arrow-down" /></div>}
              <div className="arch-layer">
                <div className="arch-label">{layer.label}</div>
                <div className="arch-nodes">
                  {layer.nodes.map((n) => (
                    <div className={`arch-node arch-node-${layer.color}`} key={n.text}>
                      <i className={`fas ${n.icon}`} /> {n.text}
                    </div>
                  ))}
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
