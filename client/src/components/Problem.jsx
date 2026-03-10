import React from 'react';
import useReveal from '../hooks/useReveal';

const pains = [
  { icon: 'fa-chart-line', cls: 'red', val: '45%', label: 'Poor Compliance', desc: 'Only 45% of reports meet handbook requirements', w: '45%' },
  { icon: 'fa-hourglass-half', cls: 'orange', val: '60%', label: 'Late Reporting', desc: 'Issues reported after the required 24-hour window', w: '60%' },
  { icon: 'fa-puzzle-piece', cls: 'yellow', val: '70%', label: 'Incomplete Submissions', desc: 'Critical information missing from reports', w: '70%' },
  { icon: 'fa-user-clock', cls: 'purple', val: '30+', label: 'Days to Learn', desc: 'New employees take 30+ days to learn procedures', w: '85%' },
];

export default function Problem() {
  const ref = useReveal();

  return (
    <section className="section problem-section" id="problem">
      <div className="container" ref={ref}>
        <div className="section-header">
          <span className="section-badge"><i className="fas fa-exclamation-triangle" /> The Challenge</span>
          <h2 className="section-title">The <span className="gradient-text">Compliance Gap</span> Is Real</h2>
          <p className="section-desc">Employees struggle with a 50-page handbook while the current system offers only 3 basic fields.</p>
        </div>

        <div className="gap-visual">
          {/* Handbook side */}
          <div className="gap-side gap-handbook">
            <div className="gap-card">
              <div className="gap-card-header"><i className="fas fa-book" /><h3>The Handbook</h3></div>
              <ul className="gap-list">
                {['50 pages of detailed policies', 'Complex routing workflows', 'Notification requirements',
                  'Threshold calculations', 'Time-sensitive rules (24hr)', 'Multi-party escalation'].map((t) => (
                  <li key={t}><i className="fas fa-file-alt" /> {t}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="gap-arrow">
            <div className="gap-arrow-line" />
            <div className="gap-badge">GAP</div>
            <div className="gap-arrow-line" />
          </div>

          {/* Current system side */}
          <div className="gap-side gap-current">
            <div className="gap-card gap-card-bad">
              <div className="gap-card-header"><i className="fas fa-desktop" /><h3>Current System</h3></div>
              <div className="gap-form-preview">
                <div className="mock-field"><label>Date</label><input type="text" placeholder="mm/dd/yyyy" disabled /></div>
                <div className="mock-field"><label>Date Aware</label><input type="text" placeholder="mm/dd/yyyy" disabled /></div>
                <div className="mock-field"><label>Division</label><select disabled><option>Select...</option></select></div>
                <div className="mock-submit">Submit</div>
              </div>
              <p className="gap-card-note">That's it. Just 3 fields. No guidance.</p>
            </div>
          </div>
        </div>

        <div className="pain-points">
          {pains.map((p) => (
            <div className="pain-card reveal-child" key={p.label}>
              <div className={`pain-icon pain-icon-${p.cls}`}><i className={`fas ${p.icon}`} /></div>
              <div className="pain-value">{p.val}</div>
              <div className="pain-label">{p.label}</div>
              <p>{p.desc}</p>
              <div className="pain-bar">
                <div className={`pain-bar-fill pain-bar-${p.cls}`} style={{ width: p.w }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
