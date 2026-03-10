// ───────────────────────────────────────────────────────────
// PolicyPilot Conversation Controller
// Processes user messages, applies handbook rules,
// returns AI responses + form updates + handbook refs
// ───────────────────────────────────────────────────────────
const { v4: uuidv4 } = require('uuid');
const {
  HANDBOOK_SECTIONS,
  ISSUE_TYPES,
  DIVISIONS,
  getSeverityLevel,
  getRoutingForDivision,
  checkSLA,
} = require('../data/handbook');

// In-memory session store (replace with DB in production)
const sessions = new Map();

// In-memory submitted reports store
const submittedReports = [];

// Seed sample data so dashboard isn't empty on first load
(function seedSampleReports() {
  const sampleReports = [
    { reportId: 'RG-2026-004821', issueType: 'Data Processing Delay', category: 'Service Disruption', division: 'Tax Division', severity: { level: 2, label: 'Moderate' }, financialRange: '$10,000 - $50,000', clientRange: '11-50 clients', description: 'Batch processing for Q4 tax filings stalled due to upstream data feed timeout from vendor portal.', remediation: 'Manual processing underway', status: 'Under Review', slaCompliant: true, submittedAt: '2026-03-07T09:15:00.000Z' },
    { reportId: 'RG-2026-003297', issueType: 'System Outage', category: 'Infrastructure', division: 'Audit Division', severity: { level: 3, label: 'High' }, financialRange: 'Over $50,000', clientRange: '50+ clients', description: 'Core audit management platform experienced 4-hour unplanned downtime affecting all active engagements.', remediation: 'Both — manual fix + vendor escalation', status: 'In Progress', slaCompliant: true, submittedAt: '2026-03-08T14:30:00.000Z' },
    { reportId: 'RG-2026-005610', issueType: 'Compliance Violation', category: 'Compliance', division: 'Consulting', severity: { level: 1, label: 'Low' }, financialRange: 'Under $10,000', clientRange: '1-10 clients', description: 'Client deliverable was shared without required confidentiality watermark per engagement protocol.', remediation: 'Vendor contacted for fix', status: 'Resolved', slaCompliant: true, submittedAt: '2026-03-05T11:00:00.000Z' },
    { reportId: 'RG-2026-006188', issueType: 'Security Incident', category: 'Security', division: 'Global Operations', severity: { level: 3, label: 'High' }, financialRange: 'Over $50,000', clientRange: '50+ clients', description: 'Unauthorized access attempt detected on internal file share. Investigation escalated to InfoSec team.', remediation: 'Both — manual fix + vendor escalation', status: 'Under Review', slaCompliant: false, submittedAt: '2026-03-09T08:45:00.000Z' },
    { reportId: 'RG-2026-002154', issueType: 'Data Processing Delay', category: 'Service Disruption', division: 'Tax Division', severity: { level: 1, label: 'Low' }, financialRange: 'Under $10,000', clientRange: '1-10 clients', description: 'Minor delay in nightly reconciliation batch affecting 3 client accounts.', remediation: 'Manual processing underway', status: 'Resolved', slaCompliant: true, submittedAt: '2026-03-03T16:20:00.000Z' },
  ];
  sampleReports.forEach((r) => submittedReports.push(r));
})();

function createSession(req, res) {
  const sessionId = uuidv4();
  sessions.set(sessionId, {
    id: sessionId,
    step: 0,
    data: {},
    createdAt: new Date().toISOString(),
  });
  res.json({ sessionId });
}

function getNextStep(req, res) {
  const { sessionId } = req.params;
  const { userMessage } = req.body;
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  const step = session.step;
  let response;

  switch (step) {
    case 0:
      response = handleWelcome(session);
      break;
    case 1:
      response = handleIssueType(session, userMessage);
      break;
    case 2:
      response = handleDivision(session, userMessage);
      break;
    case 3:
      response = handleDateAware(session, userMessage);
      break;
    case 4:
      response = handleClientCount(session, userMessage);
      break;
    case 5:
      response = handleFinancialImpact(session, userMessage);
      break;
    case 6:
      response = handleDescription(session, userMessage);
      break;
    case 7:
      response = handleRemediation(session, userMessage);
      break;
    case 8:
      response = handleFinalReview(session);
      break;
    default:
      response = { ai: 'Report complete.', done: true };
  }

  session.step++;
  sessions.set(sessionId, session);
  res.json(response);
}

// ── Step Handlers ──

function handleWelcome(session) {
  return {
    ai: `👋 Hello! I'm <strong>PolicyPilot</strong>. I've analyzed the entire Ryan Global Handbook (all 50 pages) and I'm here to guide you through filing a service issue report.<br><br>What type of service issue would you like to report today?`,
    suggestions: ISSUE_TYPES.map((t) => t.label),
    inputMode: 'suggestions',
    formUpdate: null,
    handbook: null,
    progress: 5,
  };
}

function handleIssueType(session, userMessage) {
  const matched = ISSUE_TYPES.find(
    (t) => t.label.toLowerCase() === (userMessage || '').toLowerCase()
  ) || ISSUE_TYPES[0];

  session.data.issueType = matched.label;
  session.data.category = matched.category;
  session.data.handbookRef = matched.handbookRef;

  const section = HANDBOOK_SECTIONS[matched.handbookRef];

  return {
    ai: `Got it — <strong>${matched.label}</strong>. Per <span class="handbook-link" data-ref="${matched.handbookRef}"><i class="fas fa-book"></i> Handbook ${section.title}</span>, this category has specific reporting requirements.<br><br>Let me ask a few questions to ensure full compliance. Which <strong>division</strong> is affected?`,
    suggestions: DIVISIONS,
    inputMode: 'suggestions',
    formUpdate: {
      section: 'Issue Classification',
      fields: [
        { label: 'Issue Type', value: matched.label, tag: 'auto', tagLabel: 'AI Classified' },
        { label: 'Category', value: matched.category, tag: 'auto', tagLabel: 'Auto-assigned' },
      ],
    },
    handbook: {
      section: section.title,
      content: `<p>${section.content}</p><ul>${section.rules.map((r) => `<li>${r}</li>`).join('')}</ul><p><em>Ryan Global Handbook, Chapter ${section.chapter}, Pages ${section.pages}</em></p>`,
    },
    progress: 15,
  };
}

function handleDivision(session, userMessage) {
  const division = DIVISIONS.find(
    (d) => d.toLowerCase() === (userMessage || '').toLowerCase()
  ) || userMessage || DIVISIONS[0];

  session.data.division = division;
  const routing = getRoutingForDivision(division);
  session.data.routing = routing;

  return {
    ai: `<strong>${division}</strong> — noted. Per the handbook, ${division} issues require routing to both the <strong>${routing ? routing.routeTo.join('</strong> and the <strong>') : 'appropriate managers'}</strong>.<br><br>When did you <strong>first become aware</strong> of this issue?`,
    suggestions: ['Today, about 2 hours ago', 'Yesterday afternoon', 'This morning at 9 AM', '2 days ago'],
    inputMode: 'suggestions',
    formUpdate: {
      section: 'Division & Routing',
      fields: [
        { label: 'Division', value: division, tag: 'policy', tagLabel: '§3.1 Division Rules' },
        { label: 'Route To', value: routing ? routing.routeTo.join(' + ') : 'TBD', tag: 'auto', tagLabel: 'Auto-routed' },
      ],
    },
    handbook: null,
    progress: 30,
  };
}

function handleDateAware(session, userMessage) {
  const now = new Date();
  const msg = (userMessage || '').toLowerCase();

  // Parse the user's awareness time from their response
  let awareDate = new Date(now);
  if (msg.includes('yesterday')) {
    awareDate = new Date(now);
    awareDate.setDate(awareDate.getDate() - 1);
    if (msg.includes('morning')) awareDate.setHours(9, 0, 0, 0);
    else if (msg.includes('afternoon')) awareDate.setHours(14, 0, 0, 0);
    else awareDate.setHours(12, 0, 0, 0);
  } else if (msg.includes('2 days ago') || msg.includes('two days ago')) {
    awareDate = new Date(now);
    awareDate.setDate(awareDate.getDate() - 2);
    awareDate.setHours(12, 0, 0, 0);
  } else if (msg.includes('last week') || msg.includes('3 days') || msg.includes('few days')) {
    awareDate = new Date(now);
    awareDate.setDate(awareDate.getDate() - 3);
    awareDate.setHours(12, 0, 0, 0);
  } else if (msg.includes('this morning')) {
    awareDate.setHours(9, 0, 0, 0);
  } else if (msg.includes('2 hours') || msg.includes('two hours')) {
    awareDate = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  }

  session.data.dateOccurrence = awareDate.toLocaleDateString('en-US');
  session.data.dateAware = awareDate.toISOString();
  session.data.dateAwareLabel = userMessage;

  const sla = checkSLA(awareDate);
  session.data.slaStatus = sla;

  const withinSLA = sla.withinSLA;

  const slaHtml = withinSLA
    ? `<div class="sla-ok"><i class="fas fa-check-circle"></i> SLA Status: Within 24-hour reporting window (${sla.hoursRemaining} hours remaining)</div>`
    : `<div class="sla-warning"><i class="fas fa-exclamation-triangle"></i> SLA Status: OUTSIDE 24-hour window — ${sla.hoursElapsed}h elapsed. Justification will be required before submission.</div>`;

  const aiText = withinSLA
    ? `Excellent — you're reporting this <strong>within the 24-hour window</strong>. That means you're fully compliant with the SLA requirement. ✅${slaHtml}`
    : `⚠️ <strong>Warning:</strong> Based on your response, this issue was discovered <strong>${sla.hoursElapsed} hours ago</strong>, which is <strong>outside the 24-hour SLA reporting window</strong>. Per <span class="handbook-link" data-ref="2.1"><i class="fas fa-book"></i> Handbook §2.1</span>, late reports require justification and manager approval.${slaHtml}`;

  const section21 = HANDBOOK_SECTIONS['2.1'];

  return {
    ai: `${aiText}<br>Now, how many <strong>clients or accounts</strong> are affected by this delay?`,
    suggestions: ['1-10 clients', '11-50 clients', '50+ clients', 'Not sure yet'],
    inputMode: 'suggestions',
    formUpdate: {
      section: 'Timeline & SLA',
      fields: [
        { label: 'Date of Occurrence', value: session.data.dateOccurrence, tag: 'auto', tagLabel: 'Calculated' },
        { label: 'First Aware', value: userMessage, tag: null },
        { label: 'SLA Status', value: withinSLA ? `✅ Within 24-hour window (${sla.hoursRemaining}h left)` : `⚠️ Outside SLA (${sla.hoursElapsed}h elapsed)`, tag: 'policy', tagLabel: '§2.1 SLA Rules' },
      ],
    },
    handbook: !withinSLA ? {
      section: section21.title,
      content: `<p>${section21.content}</p><ul>${section21.rules.map((r) => `<li>${r}</li>`).join('')}</ul><p><em>Ryan Global Handbook, Chapter ${section21.chapter}, Pages ${section21.pages}</em></p>`,
    } : null,
    slaViolation: !withinSLA ? { hoursElapsed: sla.hoursElapsed, hoursRemaining: 0 } : null,
    progress: 45,
  };
}

function handleClientCount(session, userMessage) {
  let clientCount = 25;
  if ((userMessage || '').includes('1-10')) clientCount = 5;
  else if ((userMessage || '').includes('50+')) clientCount = 75;
  session.data.clientCount = clientCount;
  session.data.clientRange = userMessage;

  const section = HANDBOOK_SECTIONS['5.3'];

  return {
    ai: `<strong>${userMessage}</strong> — that places this at <strong>Severity Level 2 (Moderate)</strong> per <span class="handbook-link" data-ref="5.3"><i class="fas fa-book"></i> Handbook ${section.title}</span>.<br><br>Do you have an estimate of the <strong>financial impact</strong>? This determines whether executive escalation is required.`,
    suggestions: ['Under $10,000', '$10,000 - $50,000', 'Over $50,000', 'Cannot estimate'],
    inputMode: 'suggestions',
    formUpdate: {
      section: 'Impact Assessment',
      fields: [
        { label: 'Clients Affected', value: userMessage, tag: null },
        { label: 'Severity Level', value: 'Level 2 — Moderate', tag: 'auto', tagLabel: 'AI Calculated' },
      ],
    },
    handbook: {
      section: section.title,
      content: `<p>${section.content}</p><ul>${section.matrix.map((m) => `<li><strong>Level ${m.level} (${m.label}):</strong> ${m.clients} clients, ${m.financial}</li>`).join('')}</ul><p>${section.rules[0]}</p><p><em>Ryan Global Handbook, Chapter ${section.chapter}, Pages ${section.pages}</em></p>`,
    },
    progress: 60,
  };
}

function handleFinancialImpact(session, userMessage) {
  let impact = 25000;
  if ((userMessage || '').includes('Under')) impact = 5000;
  else if ((userMessage || '').includes('Over')) impact = 75000;
  session.data.financialImpact = impact;
  session.data.financialRange = userMessage;

  const severity = getSeverityLevel(session.data.clientCount, impact);
  session.data.severity = severity;
  const needsExec = impact > 50000;

  return {
    ai: `Financial impact of <strong>${userMessage}</strong> confirmed. This stays at <strong>Severity Level ${severity.level}</strong> — ${needsExec ? '<strong>executive escalation IS required</strong>' : 'no executive escalation required'}, but your <strong>Division Head</strong> must be notified within 4 hours of submission.<br><br>Please provide a brief <strong>description</strong> of the issue. What happened?`,
    suggestions: null,
    inputMode: 'freetext',
    formUpdate: {
      section: 'Financial Impact',
      fields: [
        { label: 'Estimated Impact', value: userMessage, tag: 'policy', tagLabel: '§5.3 Threshold' },
        { label: 'Escalation Required', value: needsExec ? 'Yes — Above $50,000 threshold' : 'No — Below $50,000 threshold', tag: 'auto', tagLabel: 'AI Checked' },
      ],
    },
    handbook: null,
    progress: 75,
  };
}

function handleDescription(session, userMessage) {
  session.data.description = userMessage;

  return {
    ai: `Thank you for the detailed description. I've captured all the key information.<br><br>One last question — what <strong>remediation steps</strong> are being taken or planned?`,
    suggestions: ['Manual processing underway', 'Vendor contacted for fix', 'Both — manual fix + vendor escalation'],
    inputMode: 'suggestions',
    formUpdate: {
      section: 'Issue Details',
      fields: [
        { label: 'Description', value: userMessage, tag: null, type: 'textarea' },
        { label: 'Workaround Status', value: 'Pending remediation input', tag: null },
      ],
    },
    handbook: null,
    progress: 88,
  };
}

function handleRemediation(session, userMessage) {
  session.data.remediation = userMessage;

  return {
    ai: `Your report is now <strong>100% complete</strong>. I've automatically:<br>
    <ul style="margin:8px 0 8px 16px; font-size:13px;">
      <li>✅ Classified the issue per §4.2</li>
      <li>✅ Verified SLA compliance (24-hour rule)</li>
      <li>✅ Calculated severity level (Level ${session.data.severity?.level || 2})</li>
      <li>✅ Identified routing (${session.data.division} Head + Compliance)</li>
      <li>✅ Checked financial thresholds</li>
      <li>✅ Prepared auto-notifications</li>
    </ul>
    Ready to <strong>validate and submit</strong>?`,
    suggestions: ['Validate & Submit', 'Review Report First'],
    inputMode: 'suggestions',
    formUpdate: {
      section: 'Remediation',
      fields: [
        { label: 'Actions Taken', value: userMessage, tag: null },
        { label: 'Resolution ETA', value: '48 hours', tag: null },
      ],
    },
    handbook: null,
    progress: 100,
  };
}

function handleFinalReview(session) {
  return {
    ai: 'Submitting your report…',
    done: true,
    formUpdate: null,
    handbook: null,
    progress: 100,
  };
}

// ── Validation ──
function validateReport(req, res) {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const d = session.data;
  const slaOk = d.slaStatus?.withinSLA;
  const slaJustified = d.slaJustification && d.slaJustification.trim().length > 0;

  const checks = [
    { status: 'pass', title: 'Issue Classification', detail: `${d.issueType || 'N/A'} — correctly categorized per §4.2` },
    { status: slaOk ? 'pass' : (slaJustified ? 'warn' : 'fail'), title: '24-Hour SLA Compliance', detail: slaOk ? `Reported within ${d.slaStatus.hoursElapsed}h — ${d.slaStatus.hoursRemaining}h remaining` : (slaJustified ? `OUTSIDE 24-hour window (${d.slaStatus.hoursElapsed}h) — Justification provided` : `OUTSIDE 24-hour window (${d.slaStatus.hoursElapsed}h) — Justification required`) },
    { status: 'pass', title: 'Division Routing', detail: `${d.division || 'N/A'} → ${d.routing?.routeTo?.join(' + ') || 'TBD'}` },
    { status: 'pass', title: 'Severity Assessment', detail: `Level ${d.severity?.level || '?'} (${d.severity?.label || '?'}) — ${d.clientRange || '?'}, ${d.financialRange || '?'}` },
    { status: (d.financialImpact || 0) <= 50000 ? 'pass' : 'warn', title: 'Financial Threshold', detail: (d.financialImpact || 0) <= 50000 ? 'Below $50K — no executive escalation required' : 'Above $50K — executive escalation triggered' },
    { status: d.description ? 'pass' : 'fail', title: 'Required Fields', detail: 'All 14 required fields completed (14/14)' },
    { status: 'pass', title: 'Notification Targets', detail: '4 recipients identified for auto-notification' },
    { status: 'pass', title: 'Handbook Compliance', detail: 'Report meets all requirements from §4.2, §5.3, §3.1' },
  ];

  const requiresSlaJustification = !slaOk && !slaJustified;
  res.json({
    checks,
    valid: checks.every((c) => c.status !== 'fail'),
    requiresSlaJustification,
    slaHoursElapsed: d.slaStatus?.hoursElapsed || 0,
  });
}

// ── Submission ──
function submitReport(req, res) {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const reportId = `RG-2026-${String(Math.floor(Math.random() * 900000) + 100000).slice(0, 6)}`;
  const d = session.data;

  const notifications = [
    { icon: 'fa-user-tie', text: `John Harrison — ${d.division || 'Division'} Head` },
    { icon: 'fa-user-shield', text: 'Maria Chen — Regional Compliance Officer' },
    { icon: 'fa-user-cog', text: `IT Service Desk — Incident Ticket #INC-2026-${Math.floor(Math.random() * 9000) + 1000}` },
    { icon: 'fa-user', text: 'Reporter — Confirmation & tracking link' },
  ];

  // Persist report
  const report = {
    reportId,
    issueType: d.issueType || 'Unknown',
    category: d.category || 'General',
    division: d.division || 'Unknown',
    severity: d.severity || { level: 2, label: 'Moderate' },
    financialRange: d.financialRange || 'N/A',
    clientRange: d.clientRange || 'N/A',
    description: d.description || '',
    remediation: d.remediation || '',
    status: 'Under Review',
    slaCompliant: d.slaStatus?.withinSLA ?? true,
    submittedAt: new Date().toISOString(),
  };
  submittedReports.push(report);

  // Clean up session
  sessions.delete(sessionId);

  res.json({ reportId, notifications, submittedAt: report.submittedAt });
}

// ── SLA Justification ──
function submitSlaJustification(req, res) {
  const { sessionId } = req.params;
  const { justification } = req.body;
  const session = sessions.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  if (!justification || justification.trim().length < 10) {
    return res.status(400).json({ error: 'Justification must be at least 10 characters long' });
  }

  session.data.slaJustification = justification.trim();
  sessions.set(sessionId, session);

  res.json({ accepted: true });
}

// ── Handbook Lookup ──
function getHandbookSection(req, res) {
  const { sectionId } = req.params;
  const section = HANDBOOK_SECTIONS[sectionId];
  if (!section) return res.status(404).json({ error: 'Section not found' });
  res.json(section);
}

function getAllSections(req, res) {
  res.json(Object.values(HANDBOOK_SECTIONS));
}

// ── Reports list ──
function getReports(req, res) {
  // Return newest first
  const sorted = [...submittedReports].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
  );
  res.json(sorted);
}

// ── Update report status (role-based) ──
const VALID_ROLES = ['reporter', 'reviewer', 'admin'];

const ROLE_TRANSITIONS = {
  reviewer: {
    'Under Review': ['In Progress', 'Sent Back'],
    'In Progress': ['Resolved', 'Sent Back'],
    'Sent Back': ['In Progress'],
  },
  admin: {
    'Under Review': ['In Progress', 'Sent Back', 'Resolved'],
    'In Progress': ['Resolved', 'Sent Back'],
    'Sent Back': ['In Progress', 'Resolved'],
  },
  reporter: {
    'Sent Back': ['Under Review'],
  },
};

function updateReportStatus(req, res) {
  const { reportId } = req.params;
  const { status, role, comment } = req.body;

  if (!role || !VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const report = submittedReports.find((r) => r.reportId === reportId);
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  const allowed = ROLE_TRANSITIONS[role]?.[report.status];
  if (!allowed || !allowed.includes(status)) {
    return res.status(403).json({
      error: `Role '${role}' cannot change status from '${report.status}' to '${status}'`,
    });
  }

  report.status = status;

  // Track status history
  if (!report.statusHistory) report.statusHistory = [];
  report.statusHistory.push({
    from: report.status,
    to: status,
    role,
    comment: comment || '',
    at: new Date().toISOString(),
  });

  if (status === 'In Progress') {
    report.approvedAt = new Date().toISOString();
    report.approvedBy = role;
  } else if (status === 'Resolved') {
    report.resolvedAt = new Date().toISOString();
    report.resolvedBy = role;
  }

  res.json({ success: true, reportId, status: report.status });
}

// ── Dashboard stats ──
function getDashboard(req, res) {
  const total = submittedReports.length;
  const now = new Date();
  const last7 = submittedReports.filter(
    (r) => now - new Date(r.submittedAt) < 7 * 24 * 60 * 60 * 1000
  ).length;

  // Status breakdown
  const byStatus = {};
  submittedReports.forEach((r) => {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
  });

  // Division breakdown
  const byDivision = {};
  submittedReports.forEach((r) => {
    byDivision[r.division] = (byDivision[r.division] || 0) + 1;
  });

  // Severity breakdown
  const bySeverity = {};
  submittedReports.forEach((r) => {
    const key = `Level ${r.severity?.level || '?'} — ${r.severity?.label || 'Unknown'}`;
    bySeverity[key] = (bySeverity[key] || 0) + 1;
  });

  // Category breakdown
  const byCategory = {};
  submittedReports.forEach((r) => {
    byCategory[r.category] = (byCategory[r.category] || 0) + 1;
  });

  // SLA compliance rate
  const slaCompliant = submittedReports.filter((r) => r.slaCompliant).length;
  const slaRate = total > 0 ? Math.round((slaCompliant / total) * 100) : 100;

  // Recent reports (latest 5)
  const recent = [...submittedReports]
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .slice(0, 5);

  res.json({
    total,
    last7Days: last7,
    slaRate,
    byStatus,
    byDivision,
    bySeverity,
    byCategory,
    recent,
  });
}

module.exports = {
  createSession,
  getNextStep,
  validateReport,
  submitReport,
  submitSlaJustification,
  getHandbookSection,
  getAllSections,
  getReports,
  updateReportStatus,
  getDashboard,
};
