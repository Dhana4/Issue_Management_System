import React, { useRef, useEffect, useState } from 'react';
import { useDemo } from '../context/DemoContext';
import { useNotification } from '../context/NotificationContext';
import ValidationModal from './ValidationModal';
import SuccessModal from './SuccessModal';
import SlaWarningModal from './SlaWarningModal';

export default function ReportIssue() {
  const {
    running, messages, formSections, suggestions, inputMode,
    progress, handbook, typing, startDemo, sendUserMessage,
    resetDemo, closeHandbook, submission,
  } = useDemo();

  const { addNotification } = useNotification();
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const [inputVal, setInputVal] = useState('');

  useEffect(() => {
    if (submission?.reportId) {
      addNotification({ type: 'success', title: 'Report Submitted', message: `Report ${submission.reportId} has been submitted successfully.` });
    }
  }, [submission, addNotification]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (inputMode === 'freetext' && inputRef.current) inputRef.current.focus();
  }, [inputMode]);

  const handleSend = () => {
    const text = inputVal.trim();
    if (!text) return;
    setInputVal('');
    sendUserMessage(text);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <section className="section report-section" id="report">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-green">
            <i className="fas fa-flag" /> Report an Issue
          </span>
          <h2 className="section-title">
            Submit a <span className="gradient-text">Service Issue</span>
          </h2>
          <p className="section-desc">
            PolicyPilot will guide you through every step — ensuring full
            handbook compliance, proper routing, and SLA adherence.
          </p>
        </div>

        {!running ? (
          /* ── Landing Card ── */
          <div className="report-landing">
            <div className="report-landing-icon">
              <i className="fas fa-headset" />
            </div>
            <h3>Ready to report an issue?</h3>
            <p>
              Click the button below to start the AI-guided reporting flow. The
              PolicyPilot will ask you a series of questions, auto-classify the
              issue, check SLA compliance, and prepare all notifications —
              so nothing is missed.
            </p>
            <ul className="report-checklist">
              <li><i className="fas fa-check-circle" /> AI-guided step-by-step flow</li>
              <li><i className="fas fa-check-circle" /> Automatic handbook compliance checks</li>
              <li><i className="fas fa-check-circle" /> Smart routing &amp; severity calculation</li>
              <li><i className="fas fa-check-circle" /> One-click validation &amp; submit</li>
            </ul>
            <button className="report-start-btn" onClick={startDemo}>
              <i className="fas fa-paper-plane" /> Start Issue Report
            </button>
          </div>
        ) : (
          /* ── Active Reporting App ── */
          <div className="demo-app report-app">
            {/* Header */}
            <div className="demo-header">
              <div className="demo-header-left">
                <div className="demo-dots">
                  <span className="dot dot-red" />
                  <span className="dot dot-yellow" />
                  <span className="dot dot-green" />
                </div>
                <span className="demo-title">
                  <i className="fas fa-flag" /> Ryan Global — Issue Reporting
                </span>
              </div>
              <div className="demo-header-right">
                <span className="demo-user">
                  <i className="fas fa-user-circle" /> Current User
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="demo-body">
              {/* Chat Panel */}
              <div className="demo-chat-panel">
                <div className="chat-panel-header">
                  <div className="copilot-avatar">
                    <i className="fas fa-robot" />
                    <span className="status-dot" />
                  </div>
                  <div>
                    <h4>PolicyPilot</h4>
                    <span className="copilot-status">Online — Assisting</span>
                  </div>
                </div>

                <div className="chat-messages">
                  {messages.map((m, i) => (
                    <div className={`msg msg-${m.role}`} key={i}>
                      <div className="msg-avatar">
                        <i className={`fas fa-${m.role === 'ai' ? 'robot' : 'user'}`} />
                      </div>
                      <div className="msg-bubble" dangerouslySetInnerHTML={{ __html: m.html }} />
                    </div>
                  ))}
                  {typing && (
                    <div className="msg msg-ai">
                      <div className="msg-avatar"><i className="fas fa-robot" /></div>
                      <div className="msg-bubble">
                        <div className="typing-indicator">
                          <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="chat-input-area">
                  {suggestions.length > 0 && (
                    <div className="chat-suggestions">
                      {suggestions.map((s) => (
                        <button className="suggestion-chip" key={s} onClick={() => sendUserMessage(s)}>{s}</button>
                      ))}
                    </div>
                  )}
                  <div className="chat-input-row">
                    <input
                      ref={inputRef}
                      className="chat-input"
                      placeholder="Type your response..."
                      disabled={inputMode !== 'freetext'}
                      value={inputVal}
                      onChange={(e) => setInputVal(e.target.value)}
                      onKeyDown={handleKey}
                    />
                    <button className="chat-send" disabled={inputMode !== 'freetext'} onClick={handleSend}>
                      <i className="fas fa-paper-plane" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Form Panel */}
              <div className="demo-form-panel">
                <div className="form-panel-header">
                  <h4><i className="fas fa-file-alt" /> Issue Report</h4>
                  <div className="form-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="progress-text">{progress}% Complete</span>
                  </div>
                </div>

                <div className="form-body">
                  {formSections.length === 0 ? (
                    <div className="form-placeholder">
                      <i className="fas fa-magic" />
                      <p>PolicyPilot is ready to build your report</p>
                      <span>Answer the questions on the left — the form fills automatically</span>
                    </div>
                  ) : (
                    formSections.map((sec, i) => (
                      <div className="form-section" key={i}>
                        <div className="form-section-title">{sec.section}</div>
                        {sec.fields.map((f, j) => (
                          <div className="form-field" key={j}>
                            <label>{f.label}</label>
                            {f.type === 'textarea' ? (
                              <textarea className="field-filled" readOnly value={f.value} />
                            ) : (
                              <input type="text" className="field-filled" readOnly value={f.value} />
                            )}
                            {f.tag && (
                              <div className={`field-tag field-tag-${f.tag}`}>
                                <i className={`fas fa-${f.tag === 'auto' ? 'robot' : 'book'}`} /> {f.tagLabel}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>

                {handbook && (
                  <div className="handbook-ref">
                    <div className="handbook-ref-header">
                      <i className="fas fa-book" />
                      <span>Handbook Reference</span>
                      <button className="handbook-close" onClick={closeHandbook}><i className="fas fa-times" /></button>
                    </div>
                    <div className="handbook-ref-body">
                      <div className="handbook-section-tag">{handbook.section}</div>
                      <div dangerouslySetInnerHTML={{ __html: handbook.content }} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="demo-footer">
              <div className="demo-footer-left">
                <span className="footer-status">
                  <i className="fas fa-circle" style={{ color: 'var(--success)' }} /> Reporting Active
                </span>
              </div>
              <div className="demo-footer-center">
                <button className="demo-control-btn demo-reset" onClick={resetDemo}>
                  <i className="fas fa-redo" /> Cancel &amp; Reset
                </button>
              </div>
              <div className="demo-footer-right">
                <span className="footer-policy">
                  <i className="fas fa-shield-alt" /> Policies: Active
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <ValidationModal />
      <SuccessModal />
      <SlaWarningModal />
    </section>
  );
}
