import React from 'react';
import { useDemo } from '../context/DemoContext';

export default function SlaWarningModal() {
  const {
    showSlaWarning,
    slaViolation,
    slaJustification,
    closeSlaWarning,
    setSlaJustification,
    submitSlaJustification,
  } = useDemo();

  if (!showSlaWarning || !slaViolation) return null;

  const isValid = slaJustification.trim().length >= 10;

  return (
    <div className="modal-overlay" onClick={closeSlaWarning}>
      <div className="modal-content modal-sla-warning" onClick={(e) => e.stopPropagation()}>
        <div className="sla-warning-header">
          <div className="sla-warning-icon">
            <i className="fas fa-exclamation-triangle" />
          </div>
          <h3>24-Hour Rule Violation</h3>
          <p className="sla-warning-subtitle">
            Per <strong>§2.1 — SLA &amp; Reporting Timelines</strong>, all service issues
            must be reported within 24 hours of discovery.
          </p>
        </div>

        <div className="sla-warning-body">
          <div className="sla-stats">
            <div className="sla-stat">
              <span className="sla-stat-label">Time Elapsed</span>
              <span className="sla-stat-value sla-stat-danger">
                {slaViolation.hoursElapsed}h
              </span>
            </div>
            <div className="sla-stat">
              <span className="sla-stat-label">SLA Limit</span>
              <span className="sla-stat-value">24h</span>
            </div>
            <div className="sla-stat">
              <span className="sla-stat-label">Overdue By</span>
              <span className="sla-stat-value sla-stat-danger">
                {Math.round((slaViolation.hoursElapsed - 24) * 10) / 10}h
              </span>
            </div>
          </div>

          <div className="sla-rule-box">
            <div className="sla-rule-title">
              <i className="fas fa-book" /> Handbook Policy
            </div>
            <ul className="sla-rule-list">
              <li>Standard issues: 24-hour reporting window from time of discovery.</li>
              <li>Late reports require justification and manager approval.</li>
              <li>SLA clock starts from the moment the employee becomes aware of the issue.</li>
            </ul>
          </div>

          <div className="sla-justification">
            <label htmlFor="sla-justification-input">
              <i className="fas fa-pen" /> Justification Required
              <span className="sla-justification-hint">
                Explain why this issue was not reported within 24 hours (min 10 characters)
              </span>
            </label>
            <textarea
              id="sla-justification-input"
              className="sla-justification-input"
              placeholder="e.g., Issue was initially believed to be resolved, but re-occurred after the 24-hour window..."
              value={slaJustification}
              onChange={(e) => setSlaJustification(e.target.value)}
              rows={4}
            />
            <div className="sla-justification-counter">
              {slaJustification.trim().length} / 10 min characters
              {isValid && <i className="fas fa-check-circle sla-counter-ok" />}
            </div>
          </div>
        </div>

        <div className="sla-warning-footer">
          <button className="btn btn-outline" onClick={closeSlaWarning}>
            Cancel
          </button>
          <button
            className="btn btn-warning"
            disabled={!isValid}
            onClick={submitSlaJustification}
          >
            <i className="fas fa-file-signature" /> Submit Justification &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
}
