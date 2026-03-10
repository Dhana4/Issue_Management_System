import React from 'react';
import { useDemo } from '../context/DemoContext';

export default function ValidationModal() {
  const { showValidation, validation, closeValidation, doSubmit } = useDemo();
  if (!showValidation || !validation) return null;

  return (
    <div className="modal-overlay" onClick={closeValidation}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3><i className="fas fa-clipboard-check" /> Pre-Submission Validation</h3>
        </div>
        <div className="modal-body">
          {validation.checks.map((c, i) => (
            <div className="validation-item" key={i} style={{ animationDelay: `${i * 0.15}s` }}>
              <div className={`val-icon val-${c.status}`}>
                <i className={`fas fa-${c.status === 'pass' ? 'check' : c.status === 'warn' ? 'exclamation' : 'times'}`} />
              </div>
              <div className="val-text">
                <strong>{c.title}</strong>
                <span>{c.detail}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={closeValidation}>Close</button>
          <button className="btn btn-primary" onClick={doSubmit}>
            <i className="fas fa-paper-plane" /> Submit Report
          </button>
        </div>
      </div>
    </div>
  );
}
