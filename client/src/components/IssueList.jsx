import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, Zap, Bug, Sparkles, ChevronDown, ChevronUp, Code2 } from 'lucide-react';

export default function IssueList({ issues = [], onTriggerFix }) {
  const [expandedIssueId, setExpandedIssueId] = useState(null);

  if (!issues || issues.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'rgba(16, 185, 129, 0.1)',
          color: '#10b981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <Sparkles size={28} />
        </div>
        <h3 style={{ color: 'var(--text-main)', marginBottom: '0.4rem' }}>No Issues Found!</h3>
        <p style={{ fontSize: '0.9rem' }}>Your code passed static and AI multi-layer analysis cleanly.</p>
      </div>
    );
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Security': return <ShieldAlert size={16} color="#f43f5e" />;
      case 'Bugs': return <Bug size={16} color="#f59e0b" />;
      case 'Performance': return <Zap size={16} color="#06b6d4" />;
      default: return <AlertTriangle size={16} color="#a855f7" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Detected Issues & Vulnerabilities
          <span style={{
            fontSize: '0.78rem',
            background: 'rgba(99, 102, 241, 0.15)',
            color: '#a5b4fc',
            padding: '0.15rem 0.55rem',
            borderRadius: '12px',
            border: '1px solid rgba(99, 102, 241, 0.3)'
          }}>
            {issues.length} {issues.length === 1 ? 'issue' : 'issues'}
          </span>
        </h3>
      </div>

      {issues.map(issue => {
        const isExpanded = expandedIssueId === issue.id || issues.length <= 3;
        const severityBadgeClass = issue.severity === 'CRITICAL' 
          ? 'badge-critical' 
          : issue.severity === 'WARNING' 
          ? 'badge-warning' 
          : 'badge-info';

        return (
          <div
            key={issue.id}
            className="glass-panel"
            style={{
              padding: '1rem 1.25rem',
              borderColor: issue.severity === 'CRITICAL' ? 'rgba(244, 63, 94, 0.3)' : 'var(--border-color)',
              background: issue.severity === 'CRITICAL' ? 'rgba(244, 63, 94, 0.04)' : 'var(--bg-card)'
            }}
          >
            {/* Header row */}
            <div
              onClick={() => setExpandedIssueId(isExpanded ? null : issue.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {getCategoryIcon(issue.category)}
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {issue.title}
                    <span className={severityBadgeClass}>{issue.severity}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    Line {issue.line} • <span style={{ color: '#a5b4fc' }}>{issue.category}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Fix with AI Action Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTriggerFix(issue);
                  }}
                  className="btn-ai-fix"
                >
                  <Sparkles size={13} />
                  Fix with AI
                </button>

                {isExpanded ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
              </div>
            </div>

            {/* Expanded details */}
            {isExpanded && (
              <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {/* Code snippet context */}
                <div style={{
                  background: 'rgba(0,0,0,0.4)',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  color: '#f87171',
                  marginBottom: '0.85rem',
                  borderLeft: '3px solid #ef4444',
                  overflowX: 'auto'
                }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginBottom: '0.2rem' }}>Problematic Code (Line {issue.line}):</div>
                  {issue.codeSnippet}
                </div>

                {/* Explanation */}
                <div style={{ fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '0.6rem', lineHeight: '1.45' }}>
                  <strong style={{ color: '#a5b4fc' }}>Explanation: </strong>
                  {issue.explanation}
                </div>

                {/* Recommendation */}
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '0.85rem', lineHeight: '1.45' }}>
                  <strong style={{ color: '#34d399' }}>Recommendation: </strong>
                  {issue.recommendation}
                </div>

                {/* Suggested Code snippet */}
                {issue.suggestedCode && (
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.06)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.85rem',
                    color: '#6ee7b7'
                  }}>
                    <div style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 600, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Code2 size={13} />
                      Suggested Fix Code:
                    </div>
                    <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{issue.suggestedCode}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
