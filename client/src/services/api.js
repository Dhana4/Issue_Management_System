// ────────────────────────────────────────────────
// API Service — communicates with Node.js backend
// ────────────────────────────────────────────────
const BASE = process.env.REACT_APP_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export function createSession() {
  return request('/session', { method: 'POST' });
}

export function sendMessage(sessionId, userMessage) {
  return request(`/session/${encodeURIComponent(sessionId)}/message`, {
    method: 'POST',
    body: JSON.stringify({ userMessage }),
  });
}

export function validateReport(sessionId) {
  return request(`/session/${encodeURIComponent(sessionId)}/validate`, { method: 'POST' });
}

export function submitReport(sessionId) {
  return request(`/session/${encodeURIComponent(sessionId)}/submit`, { method: 'POST' });
}

export function submitSlaJustification(sessionId, justification) {
  return request(`/session/${encodeURIComponent(sessionId)}/sla-justification`, {
    method: 'POST',
    body: JSON.stringify({ justification }),
  });
}

export function getHandbookSection(sectionId) {
  return request(`/handbook/${encodeURIComponent(sectionId)}`);
}

export function getReports() {
  return request('/reports');
}

export function updateReportStatus(reportId, status, role, comment) {
  return request(`/reports/${encodeURIComponent(reportId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, role, comment }),
  });
}

export function getDashboard() {
  return request('/dashboard');
}
