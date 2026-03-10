import React, { useEffect, useState } from 'react';
import { getReports, updateReportStatus } from '../services/api';
import { useRole } from '../context/RoleContext';
import { useNotification } from '../context/NotificationContext';

const SEVERITY_COLORS = {
  1: '#10b981',
  2: '#f59e0b',
  3: '#ef4444',
  4: '#dc2626',
};

const STATUS_CLASS = {
  'Under Review': 'status-review',
  'In Progress': 'status-progress',
  'Sent Back': 'status-sent-back',
  Resolved: 'status-resolved',
};

// Which actions each role can take on each status
const ROLE_ACTIONS = {
  reviewer: {
    'Under Review': [
      { label: 'Approve', newStatus: 'In Progress', icon: 'fa-check-circle', cls: 'action-approve' },
      { label: 'Send Back', newStatus: 'Sent Back', icon: 'fa-reply', cls: 'action-info', needsComment: true },
    ],
    'In Progress': [
      { label: 'Resolve', newStatus: 'Resolved', icon: 'fa-check-double', cls: 'action-resolve' },
      { label: 'Send Back', newStatus: 'Sent Back', icon: 'fa-reply', cls: 'action-info', needsComment: true },
    ],
    'Sent Back': [
      { label: 'Approve', newStatus: 'In Progress', icon: 'fa-check-circle', cls: 'action-approve' },
    ],
  },
  admin: {
    'Under Review': [
      { label: 'Approve', newStatus: 'In Progress', icon: 'fa-check-circle', cls: 'action-approve' },
      { label: 'Send Back', newStatus: 'Sent Back', icon: 'fa-reply', cls: 'action-info', needsComment: true },
      { label: 'Resolve', newStatus: 'Resolved', icon: 'fa-check-double', cls: 'action-resolve' },
    ],
    'In Progress': [
      { label: 'Resolve', newStatus: 'Resolved', icon: 'fa-check-double', cls: 'action-resolve' },
      { label: 'Send Back', newStatus: 'Sent Back', icon: 'fa-reply', cls: 'action-info', needsComment: true },
    ],
    'Sent Back': [
      { label: 'Approve', newStatus: 'In Progress', icon: 'fa-check-circle', cls: 'action-approve' },
      { label: 'Resolve', newStatus: 'Resolved', icon: 'fa-check-double', cls: 'action-resolve' },
    ],
  },
  reporter: {
    'Sent Back': [
      { label: 'Resubmit', newStatus: 'Under Review', icon: 'fa-redo', cls: 'action-resubmit', needsComment: true },
    ],
  },
};

export default function SubmittedIssues() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  const [actionLoading, setActionLoading] = useState(null);
  const { role, roles } = useRole();
  const { addNotification } = useNotification();

  const load = () => {
    setLoading(true);
    getReports()
      .then(setReports)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const toggle = (id) => setExpanded((prev) => (prev === id ? null : id));

  const handleAction = async (reportId, newStatus, needsComment) => {
    if (needsComment) {
      const comment = (commentInputs[reportId] || '').trim();
      if (!comment) return;
    }
    setActionLoading(`${reportId}-${newStatus}`);
    try {
      await updateReportStatus(reportId, newStatus, role, commentInputs[reportId] || '');
      setCommentInputs((prev) => ({ ...prev, [reportId]: '' }));
      addNotification({
        type: 'success',
        title: 'Status Updated',
        message: `${reportId} moved to "${newStatus}"`,
      });
      load();
    } catch (err) {
      console.error('Status update failed:', err);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Could not update status. Please try again.',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const actions = ROLE_ACTIONS[role] || {};

  return (
    <section className="section issues-section" id="issues">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-amber">
            <i className="fas fa-list-alt" /> Submitted Issues
          </span>
          <h2 className="section-title">
            Your <span className="gradient-text">Issue Reports</span>
          </h2>
          <p className="section-desc">
            All submitted service issue reports — click any row to expand details.
            <span className="role-indicator">
              <i className={`fas ${roles[role].icon}`} style={{ color: roles[role].color }} />
              {' '}Viewing as <strong style={{ color: roles[role].color }}>{roles[role].label}</strong>
            </span>
          </p>
        </div>

        {loading ? (
          <div className="dash-loading">
            <i className="fas fa-circle-notch fa-spin" /> Loading reports…
          </div>
        ) : reports.length === 0 ? (
          <div className="issues-empty">
            <i className="fas fa-inbox" />
            <h3>No reports yet</h3>
            <p>Once you submit an issue through PolicyPilot, it will appear here.</p>
          </div>
        ) : (
          <div className="issues-list">
            <div className="issues-table-header">
              <span className="col-id">Report ID</span>
              <span className="col-type">Issue Type</span>
              <span className="col-div">Division</span>
              <span className="col-sev">Severity</span>
              <span className="col-status">Status</span>
              <span className="col-date">Date</span>
            </div>

            {reports.map((r) => {
              const rowActions = actions[r.status] || [];
              const hasActions = rowActions.length > 0;

              return (
                <div key={r.reportId} className={`issues-row-wrapper${expanded === r.reportId ? ' expanded' : ''}`}>
                  <div className="issues-row" onClick={() => toggle(r.reportId)}>
                    <span className="col-id">
                      <i className={`fas fa-chevron-${expanded === r.reportId ? 'down' : 'right'} row-arrow`} />
                      {r.reportId}
                    </span>
                    <span className="col-type">{r.issueType}</span>
                    <span className="col-div">{r.division}</span>
                    <span className="col-sev">
                      <span className="sev-badge" style={{ background: SEVERITY_COLORS[r.severity?.level] || '#6366f1' }}>
                        L{r.severity?.level} — {r.severity?.label}
                      </span>
                    </span>
                    <span className="col-status">
                      <span className={`status-pill ${STATUS_CLASS[r.status] || ''}`}>{r.status}</span>
                    </span>
                    <span className="col-date">{new Date(r.submittedAt).toLocaleDateString()}</span>
                  </div>

                  {expanded === r.reportId && (
                    <div className="issues-detail">
                      <div className="detail-grid">
                        <div className="detail-item">
                          <label>Category</label>
                          <span>{r.category}</span>
                        </div>
                        <div className="detail-item">
                          <label>Clients Affected</label>
                          <span>{r.clientRange}</span>
                        </div>
                        <div className="detail-item">
                          <label>Financial Impact</label>
                          <span>{r.financialRange}</span>
                        </div>
                        <div className="detail-item">
                          <label>SLA Compliant</label>
                          <span>{r.slaCompliant ? '✅ Yes' : '⚠️ No'}</span>
                        </div>
                      </div>
                      <div className="detail-full">
                        <label>Description</label>
                        <p>{r.description}</p>
                      </div>
                      <div className="detail-full">
                        <label>Remediation</label>
                        <p>{r.remediation}</p>
                      </div>

                      {/* Status history */}
                      {r.statusHistory && r.statusHistory.length > 0 && (
                        <div className="detail-full">
                          <label>Status History</label>
                          <div className="status-history">
                            {r.statusHistory.map((h, i) => (
                              <div className="history-entry" key={i}>
                                <span className="history-role">{h.role}</span>
                                <span className="history-arrow">→</span>
                                <span className={`status-pill ${STATUS_CLASS[h.to] || ''}`}>{h.to}</span>
                                {h.comment && <span className="history-comment">"{h.comment}"</span>}
                                <span className="history-date">{new Date(h.at).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Role-based actions */}
                      {hasActions && (
                        <div className="issue-actions">
                          <div className="actions-header">
                            <i className={`fas ${roles[role].icon}`} style={{ color: roles[role].color }} />
                            <span>{roles[role].label} Actions</span>
                          </div>

                          {rowActions.some((a) => a.needsComment) && (
                            <div className="action-comment-row">
                              <input
                                type="text"
                                className="action-comment-input"
                                placeholder="Add a comment (required for some actions)…"
                                value={commentInputs[r.reportId] || ''}
                                onChange={(e) => setCommentInputs((prev) => ({ ...prev, [r.reportId]: e.target.value }))}
                              />
                            </div>
                          )}

                          <div className="action-buttons">
                            {rowActions.map((a) => {
                              const isLoading = actionLoading === `${r.reportId}-${a.newStatus}`;
                              const disabled = isLoading || (a.needsComment && !(commentInputs[r.reportId] || '').trim());
                              return (
                                <button
                                  key={a.newStatus}
                                  className={`action-btn ${a.cls}`}
                                  disabled={disabled}
                                  onClick={(e) => { e.stopPropagation(); handleAction(r.reportId, a.newStatus, a.needsComment); }}
                                >
                                  <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : a.icon}`} />
                                  {' '}{a.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="issues-footer">
              <span>{reports.length} report{reports.length !== 1 ? 's' : ''} found</span>
              <button className="dash-refresh" onClick={load}><i className="fas fa-sync-alt" /> Refresh</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
