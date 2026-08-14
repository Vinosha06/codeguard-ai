import React from 'react';
import { History, FileText, ArrowUpRight, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function HistoryLog({ history = [], onLoadHistoryItem }) {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem 2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <History size={22} color="#a5b4fc" />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Analysis Audit History & Logs</h2>
        </div>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          {history.length} {history.length === 1 ? 'record' : 'records'} logged
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Repository / Snippet</th>
              <th style={{ padding: '0.75rem 1rem' }}>Language</th>
              <th style={{ padding: '0.75rem 1rem' }}>Quality Score</th>
              <th style={{ padding: '0.75rem 1rem' }}>Issues</th>
              <th style={{ padding: '0.75rem 1rem' }}>Analyzed Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr
                key={item.id}
                style={{
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  transition: 'background 0.15s ease'
                }}
              >
                <td style={{ padding: '0.85rem 1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={16} color="#38bdf8" />
                  {item.repository}
                </td>
                <td style={{ padding: '0.85rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#a5b4fc' }}>
                  {item.language}
                </td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <span style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    background: item.score >= 85 ? 'rgba(16, 185, 129, 0.15)' : item.score >= 70 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                    color: item.score >= 85 ? '#34d399' : item.score >= 70 ? '#fbbf24' : '#fb7185',
                    border: `1px solid ${item.score >= 85 ? 'rgba(16, 185, 129, 0.3)' : item.score >= 70 ? 'rgba(245, 158, 11, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`
                  }}>
                    {item.score} / 100
                  </span>
                </td>
                <td style={{ padding: '0.85rem 1rem', color: item.issuesCount > 0 ? '#f87171' : '#34d399' }}>
                  {item.issuesCount} {item.issuesCount === 1 ? 'issue' : 'issues'}
                </td>
                <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
