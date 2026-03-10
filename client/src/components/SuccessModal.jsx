import React from 'react';
import { useDemo } from '../context/DemoContext';

export default function SuccessModal() {
  const { showSuccess, submission, closeSuccess } = useDemo();
  if (!showSuccess || !submission) return null;

  return (
    <div className="modal-overlay" onClick={closeSuccess}>
      <div className="modal-content modal-success" onClick={(e) => e.stopPropagation()}>
        <div className="success-animation">
          <div className="success-circle"><i className="fas fa-check" /></div>
        </div>
        <h3>Report Submitted Successfully!</h3>
        <p>Your issue report has been validated and submitted. All required parties have been notified.</p>
        <div className="notification-list">
          {submission.notifications.map((n, i) => (
            <div className="notif-item" key={i} style={{ animationDelay: `${0.3 + i * 0.2}s` }}>
              <i className={`fas ${n.icon}`} /> <span>{n.text}</span>
            </div>
          ))}
        </div>
        <div className="report-id">
          Report ID: <strong>{submission.reportId}</strong>
        </div>
        <button className="btn btn-primary" onClick={closeSuccess}>Done</button>
      </div>
    </div>
  );
}
