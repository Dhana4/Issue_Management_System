import React, { useEffect, useState, useRef } from 'react';
import { getDashboard } from '../services/api';

const SEVERITY_COLORS = {
  'Level 1': '#10b981',
  'Level 2': '#f59e0b',
  'Level 3': '#ef4444',
  'Level 4': '#dc2626',
};

const STATUS_META = {
  'Under Review': { color: '#f59e0b', icon: 'fa-clock' },
  'In Progress':  { color: '#6366f1', icon: 'fa-spinner' },
  'Sent Back':    { color: '#ef4444', icon: 'fa-reply' },
  Resolved:       { color: '#10b981', icon: 'fa-check-circle' },
};

const DIVISION_COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#14b8a6'];
const CATEGORY_COLORS = ['#818cf8', '#22d3ee', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#2dd4bf'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <section className="section dashboard-section" id="dashboard">
      <div className="container">
        <div className="section-header">
          <span className="section-badge section-badge-purple">
            <i className="fas fa-chart-pie" /> Dashboard
          </span>
          <h2 className="section-title">
            Issue Reporting <span className="gradient-text">Dashboard</span>
          </h2>
          <p className="section-desc">
            Real-time overview of all submitted service issues across Ryan Global.
          </p>
        </div>

        {loading ? (
          <div className="dash-loading">
            <i className="fas fa-circle-notch fa-spin" /> Loading dashboard…
          </div>
        ) : !data ? (
          <div className="dash-loading">Unable to load dashboard data.</div>
        ) : (
          <>
            {/* KPI Row */}
            <div className="dash-kpi-row">
              <KpiCard icon="fa-file-alt" label="Total Reports" value={data.total} color="var(--primary)" />
              <KpiCard icon="fa-calendar-week" label="Last 7 Days" value={data.last7Days} color="var(--accent)" />
              <KpiCard icon="fa-shield-alt" label="SLA Compliance" value={`${data.slaRate}%`} color="var(--success)" />
              <KpiCard
                icon="fa-exclamation-triangle"
                label="Open Issues"
                value={(data.byStatus['Under Review'] || 0) + (data.byStatus['In Progress'] || 0)}
                color="var(--warning)"
              />
            </div>

            {/* Charts Row */}
            <div className="dash-charts-row">
              {/* By Status — Animated Donut chart */}
              <div className="dash-card">
                <h4><i className="fas fa-tasks" /> By Status</h4>
                <AnimatedDonutChart
                  entries={Object.entries(data.byStatus)}
                  total={data.total}
                  colorMap={STATUS_META}
                  colorKey="color"
                />
              </div>

              {/* By Division — Horizontal bar chart */}
              <div className="dash-card">
                <h4><i className="fas fa-building" /> By Division</h4>
                <HBarChart
                  entries={Object.entries(data.byDivision)}
                  total={data.total}
                  colors={DIVISION_COLORS}
                />
              </div>

              {/* By Severity — Gauge meter bars */}
              <div className="dash-card">
                <h4><i className="fas fa-layer-group" /> By Severity</h4>
                <SeverityGauge
                  entries={Object.entries(data.bySeverity)}
                  total={data.total}
                />
              </div>

              {/* By Category — Vertical Bar chart */}
              <div className="dash-card">
                <h4><i className="fas fa-tags" /> By Category</h4>
                <VBarChart
                  entries={Object.entries(data.byCategory)}
                  colors={CATEGORY_COLORS}
                />
              </div>
            </div>

            {/* Recent Activity */}
            <div className="dash-card dash-recent">
              <div className="dash-recent-header">
                <h4><i className="fas fa-history" /> Recent Activity</h4>
                <button className="dash-refresh" onClick={load}><i className="fas fa-sync-alt" /> Refresh</button>
              </div>
              <div className="dash-recent-list">
                {data.recent.map((r) => (
                  <div className="dash-recent-item" key={r.reportId}>
                    <div className="dash-recent-severity" style={{ background: SEVERITY_COLORS[`Level ${r.severity?.level}`] || '#6366f1' }}>
                      L{r.severity?.level}
                    </div>
                    <div className="dash-recent-info">
                      <strong>{r.reportId}</strong>
                      <span>{r.issueType} — {r.division}</span>
                    </div>
                    <div className="dash-recent-meta">
                      <span className={`dash-status dash-status-${r.status.replace(/\s/g, '-').toLowerCase()}`}>
                        {r.status}
                      </span>
                      <span className="dash-date">{new Date(r.submittedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ── KPI Card ── */
function KpiCard({ icon, label, value, color }) {
  return (
    <div className="dash-kpi">
      <div className="dash-kpi-icon" style={{ background: `${color}22`, color }}>
        <i className={`fas ${icon}`} />
      </div>
      <div className="dash-kpi-text">
        <span className="dash-kpi-value">{value}</span>
        <span className="dash-kpi-label">{label}</span>
      </div>
    </div>
  );
}

/* ── Animated SVG Donut / Pie Chart with stroke-dashoffset animation ── */
function AnimatedDonutChart({ entries, total, colorMap, colorKey, pie }) {
  const [animated, setAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimated(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 70;
  const innerR = pie ? 0 : 42;
  const strokeR = pie ? 55 : 56; // radius for stroke-based ring
  const strokeW = pie ? 110 : 28; // stroke width
  const circumference = 2 * Math.PI * strokeR;

  // entries can be [label, count] or [label, count, color]
  const items = entries.map((e, i) => {
    const label = e[0];
    const count = e[1];
    const color = e[2] || (colorMap && colorMap[label]?.[colorKey || 'color']) || ['#6366f1','#06b6d4','#f59e0b','#10b981','#ec4899','#8b5cf6'][i % 6];
    return { label, count, color };
  });

  // Build segments
  let cumOffset = 0;
  const segments = items.map((item, i) => {
    const pct = total > 0 ? item.count / total : 0;
    const dashLen = pct * circumference;
    const offset = cumOffset;
    cumOffset += dashLen;
    return { ...item, pct, dashLen, offset, delay: i * 0.15 };
  });

  return (
    <div className="donut-chart-wrapper" ref={ref}>
      <svg viewBox={`0 0 ${size} ${size}`} className="donut-svg">
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={strokeR} fill="none" stroke="var(--bg-elevated, #1e1e30)" strokeWidth={strokeW} />
        {/* Animated segments */}
        {segments.map((s, i) => {
          if (s.count === 0) return null;
          return (
            <circle
              key={i}
              cx={cx} cy={cy} r={strokeR}
              fill="none"
              stroke={s.color}
              strokeWidth={strokeW}
              strokeDasharray={`${s.dashLen} ${circumference - s.dashLen}`}
              strokeDashoffset={-s.offset}
              className={animated ? 'donut-segment-animated' : 'donut-segment-hidden'}
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                transform: 'rotate(-90deg)',
                animationDelay: `${s.delay}s`,
              }}
            />
          );
        })}
        {/* Center text for donut */}
        {!pie && animated && (
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" className="donut-center-text donut-text-pop">
            {total}
          </text>
        )}
      </svg>
      <div className="donut-legend">
        {segments.map((s, i) => (
          <div key={i} className={`donut-legend-item${animated ? ' legend-fade-in' : ''}`} style={{ animationDelay: `${s.delay + 0.3}s` }}>
            <span className="donut-legend-dot" style={{ background: s.color }} />
            <span className="donut-legend-label">{s.label}</span>
            <span className="donut-legend-count">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Horizontal Bar Chart ── */
function HBarChart({ entries, total, colors }) {
  const maxCount = Math.max(...entries.map(([, c]) => c), 1);
  return (
    <div className="hbar-chart">
      {entries.map(([label, count], i) => {
        const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
        const color = colors[i % colors.length];
        return (
          <div key={label} className="hbar-row">
            <span className="hbar-label">{label}</span>
            <div className="hbar-track">
              <div className="hbar-fill" style={{ width: `${pct}%`, background: color }}>
                <span className="hbar-value">{count}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Vertical Bar Chart ── */
function VBarChart({ entries, colors }) {
  const maxCount = Math.max(...entries.map(([, c]) => c), 1);
  const [animated, setAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimated(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="vbar-chart" ref={ref}>
      <div className="vbar-bars">
        {entries.map(([label, count], i) => {
          const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
          const color = colors[i % colors.length];
          return (
            <div key={label} className="vbar-col">
              <span className="vbar-value">{count}</span>
              <div className="vbar-track">
                <div
                  className="vbar-fill"
                  style={{
                    height: animated ? `${pct}%` : '0%',
                    background: `linear-gradient(to top, ${color}, ${color}cc)`,
                    transitionDelay: `${i * 0.1}s`,
                  }}
                />
              </div>
              <span className="vbar-label" title={label}>{label.length > 12 ? label.slice(0, 10) + '…' : label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Severity Gauge Meter ── */
function SeverityGauge({ entries, total }) {
  const [animated, setAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimated(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="severity-gauge" ref={ref}>
      {entries.map(([label, count], i) => {
        const lvl = label.split(' ')[1];
        const color = SEVERITY_COLORS[`Level ${lvl}`] || '#6366f1';
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const displayLabel = label.includes('—') ? label : `Level ${lvl}`;
        const sublabel = label.split('—')[1]?.trim() || label.split(' ').slice(2).join(' ') || '';

        return (
          <div key={label} className="gauge-row">
            <div className="gauge-label-col">
              <span className="gauge-level" style={{ color }}>{displayLabel}</span>
              {sublabel && <span className="gauge-sublabel">{sublabel}</span>}
            </div>
            <div className="gauge-bar-col">
              <div className="gauge-track">
                <div
                  className="gauge-fill"
                  style={{
                    width: animated ? `${pct}%` : '0%',
                    background: `linear-gradient(90deg, ${color}88, ${color})`,
                    transitionDelay: `${i * 0.12}s`,
                  }}
                />
              </div>
            </div>
            <div className="gauge-count-col">
              <span className="gauge-count" style={{ color }}>{count}</span>
              <span className="gauge-pct">{pct}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
