import React, { useRef, useEffect, useState } from 'react';
import { useDemo } from '../context/DemoContext';

export default function Demo() {
  const {
    running, messages, formSections, suggestions, inputMode,
    progress, handbook, typing, startDemo, sendUserMessage,
    resetDemo, closeHandbook,
  } = useDemo();

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const [inputVal, setInputVal] = useState('');

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // Focus input when freetext mode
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
    <section className="section demo-section" id="demo">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-blue"><i className="fas fa-play-circle" /> Interactive Demo</span>
          <h2 className="section-title">Experience <span className="gradient-text">PolicyPilot</span></h2>
          <p className="section-desc">Walk through a real issue reporting flow. PolicyPilot guides you step-by-step through the entire flow.</p>
        </div>

        <div className="demo-app">
          {/* Header */}
          <div className="demo-header">
            <div className="demo-header-left">
              <div className="demo-dots">
                <span className="dot dot-red" />
                <span className="dot dot-yellow" />
                <span className="dot dot-green" />
              </div>
              <span className="demo-title"><i className="fas fa-book-open" /> Ryan Global — Issue Reporting System</span>
            </div>
            <div className="demo-header-right">
              <span className="demo-user"><i className="fas fa-user-circle" /> Sarah Mitchell — Tax Division</span>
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
                  <span className="copilot-status">{running ? 'Online — Assisting' : 'Online — Ready to assist'}</span>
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
                    <p>Start chatting with PolicyPilot to begin your report</p>
                    <span>The form will build automatically as you answer questions</span>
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

              {/* Handbook Reference */}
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
                <i className="fas fa-circle" style={{ color: running ? 'var(--success)' : undefined }} />
                {running ? ' Demo Active' : ' Ready'}
              </span>
            </div>
            <div className="demo-footer-center">
              {!running ? (
                <button className="demo-control-btn" onClick={startDemo}>
                  <i className="fas fa-play" /> Start Guided Demo
                </button>
              ) : (
                <button className="demo-control-btn demo-reset" onClick={resetDemo}>
                  <i className="fas fa-redo" /> Reset Demo
                </button>
              )}
            </div>
            <div className="demo-footer-right">
              <span className="footer-policy">
                <i className="fas fa-shield-alt" /> Policies: {running ? 'Active' : 'Standby'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
