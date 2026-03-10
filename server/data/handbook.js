// ───────────────────────────────────────────────────────────
// Handbook Knowledge Base — Simulated RAG data store
// ───────────────────────────────────────────────────────────

const HANDBOOK_SECTIONS = {
  '4.2': {
    id: '4.2',
    title: '§4.2 — Data Processing Delays',
    chapter: 4,
    pages: '23-26',
    content: `All data processing delays exceeding 2 hours must be reported within 24 hours of discovery.`,
    rules: [
      'Severity is determined by client impact count and financial exposure.',
      'Delays in Tax and Audit divisions require immediate manager notification.',
      'Financial impact above $50,000 triggers executive escalation.',
    ],
    keywords: ['data processing', 'delay', 'batch', 'timeout', 'processing failure'],
  },
  '5.3': {
    id: '5.3',
    title: '§5.3 — Severity Classification Matrix',
    chapter: 5,
    pages: '31-34',
    content: `Severity levels are determined by combining client impact and financial exposure.`,
    matrix: [
      { level: 1, label: 'Low', clients: '1-10', financial: 'Under $10,000' },
      { level: 2, label: 'Moderate', clients: '11-50', financial: '$10,000-$50,000' },
      { level: 3, label: 'High', clients: '50+', financial: '$50,000-$200,000' },
      { level: 4, label: 'Critical', clients: 'Any', financial: 'Over $200,000 or regulatory risk' },
    ],
    rules: ['Level 2 and above require manager notification within 4 hours of report filing.'],
    keywords: ['severity', 'level', 'classification', 'matrix', 'impact'],
  },
  '3.1': {
    id: '3.1',
    title: '§3.1 — Division-Specific Routing',
    chapter: 3,
    pages: '15-18',
    content: `Each division has specific routing requirements for issue reports.`,
    divisions: {
      'Tax Division': { routeTo: ['Division Head', 'Regional Compliance Officer'], sla: '24 hours', escalation: 'Manager within 4 hours' },
      'Audit Division': { routeTo: ['Audit Partner', 'Regional Compliance Officer'], sla: '24 hours', escalation: 'Partner within 2 hours' },
      'Consulting': { routeTo: ['Practice Lead', 'Client Engagement Manager'], sla: '48 hours', escalation: 'Director within 8 hours' },
      'Global Operations': { routeTo: ['Ops Manager', 'Regional Director'], sla: '24 hours', escalation: 'VP within 4 hours' },
    },
    keywords: ['routing', 'division', 'department', 'escalation', 'notification'],
  },
  '2.1': {
    id: '2.1',
    title: '§2.1 — SLA & Reporting Timelines',
    chapter: 2,
    pages: '8-12',
    content: `All service issues must be reported within defined SLA windows.`,
    rules: [
      'Standard issues: 24-hour reporting window from time of discovery.',
      'Critical issues (Level 4): Immediate reporting required within 1 hour.',
      'Late reports require justification and manager approval.',
      'SLA clock starts from the moment the employee becomes aware of the issue.',
    ],
    keywords: ['sla', 'timeline', 'deadline', 'reporting window', '24-hour', 'late'],
  },
  '6.1': {
    id: '6.1',
    title: '§6.1 — Notification Requirements',
    chapter: 6,
    pages: '38-42',
    content: `All reports must trigger notifications to the appropriate stakeholders.`,
    rules: [
      'Division Head: Always notified for Level 2+ issues.',
      'Compliance Officer: Always notified for any reportable issue.',
      'IT Service Desk: Notified when issue involves technology systems.',
      'Reporter: Receives confirmation with tracking ID.',
      'Executive Team: Only for Level 3+ or financial impact above $50,000.',
    ],
    keywords: ['notification', 'alert', 'stakeholder', 'email', 'escalation'],
  },
};

const ISSUE_TYPES = [
  { id: 'data-processing-delay', label: 'Data Processing Delay', handbookRef: '4.2', category: 'Service Disruption' },
  { id: 'system-outage', label: 'System Outage', handbookRef: '4.2', category: 'Infrastructure' },
  { id: 'security-incident', label: 'Security Incident', handbookRef: '4.2', category: 'Security' },
  { id: 'compliance-violation', label: 'Compliance Violation', handbookRef: '4.2', category: 'Compliance' },
];

const DIVISIONS = ['Tax Division', 'Audit Division', 'Consulting', 'Global Operations'];

function getSeverityLevel(clientCount, financialImpact) {
  const matrix = HANDBOOK_SECTIONS['5.3'].matrix;
  let level = 1;
  if (clientCount > 50 || financialImpact > 50000) level = 3;
  else if (clientCount > 10 || financialImpact > 10000) level = 2;
  if (financialImpact > 200000) level = 4;
  const entry = matrix.find((m) => m.level === level);
  return { level, label: entry.label, ...entry };
}

function getRoutingForDivision(division) {
  const div = HANDBOOK_SECTIONS['3.1'].divisions[division];
  return div || null;
}

function checkSLA(dateAware) {
  const aware = new Date(dateAware);
  const now = new Date();
  const hoursElapsed = (now - aware) / (1000 * 60 * 60);
  const hoursRemaining = Math.max(0, 24 - hoursElapsed);
  return {
    withinSLA: hoursElapsed <= 24,
    hoursElapsed: Math.round(hoursElapsed * 10) / 10,
    hoursRemaining: Math.round(hoursRemaining * 10) / 10,
  };
}

module.exports = {
  HANDBOOK_SECTIONS,
  ISSUE_TYPES,
  DIVISIONS,
  getSeverityLevel,
  getRoutingForDivision,
  checkSLA,
};
