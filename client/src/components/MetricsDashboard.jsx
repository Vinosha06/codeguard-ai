import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, RadialLinearScale } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ShieldCheck, Bug, Zap, AlertTriangle, Activity, TrendingUp } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, RadialLinearScale, Title, Tooltip, Legend);

export default function MetricsDashboard({ metrics, score, history = [] }) {
  const defaultMetrics = metrics || {
    lineCount: 42,
    cyclomaticComplexity: 7,
    maxNestingDepth: 3,
    complexityRating: 'Medium',
    issuesCount: 5,
    categoryCounts: { Bugs: 2, Security: 1, CodeSmells: 3, Performance: 2, Style: 1 }
  };

  const currentScore = score ?? 82;

  // Chart 1: Issue Breakdown Bar Chart
  const barData = {
    labels: ['Bugs', 'Security', 'Code Smells', 'Performance', 'Style'],
    datasets: [
      {
        label: 'Issues Found',
        data: [
          defaultMetrics.categoryCounts.Bugs,
          defaultMetrics.categoryCounts.Security,
          defaultMetrics.categoryCounts.CodeSmells,
          defaultMetrics.categoryCounts.Performance,
          defaultMetrics.categoryCounts.Style
        ],
        backgroundColor: [
          'rgba(245, 158, 11, 0.7)',
          'rgba(244, 63, 94, 0.7)',
          'rgba(168, 85, 247, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(16, 185, 129, 0.7)'
        ],
        borderRadius: 8
      }
    ]
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af' } }
    }
  };

  // Chart 2: Historical Quality Score Trend
  const trendData = {
    labels: history.length > 0 ? history.map((_, i) => `Review ${history.length - i}`).reverse() : ['Rev 1', 'Rev 2', 'Rev 3', 'Rev 4', 'Rev 5'],
    datasets: [
      {
        label: 'Quality Score',
        data: history.length > 0 ? history.map(h => h.score).reverse() : [71, 76, 81, 88, currentScore],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#06b6d4',
        pointRadius: 5
      }
    ]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        {/* Score Card */}
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            background: `conic-gradient(#6366f1 ${currentScore * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px var(--primary-glow)'
          }}>
            <div style={{
              width: '62px',
              height: '62px',
              borderRadius: '50%',
              background: 'var(--bg-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.3rem'
            }}>
              {currentScore}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Code Quality Score</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: currentScore >= 80 ? '#34d399' : '#fbbf24' }}>
              {currentScore >= 85 ? 'Excellent' : currentScore >= 70 ? 'Good' : 'Needs Review'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Out of 100 benchmark</div>
          </div>
        </div>

        {/* Cyclomatic Complexity */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cyclomatic Complexity</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.2rem' }}>
            {defaultMetrics.cyclomaticComplexity}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
            Rating: <strong style={{ color: '#fbbf24' }}>{defaultMetrics.complexityRating}</strong>
          </div>
        </div>

        {/* Nesting Depth */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Max Nesting Depth</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#38bdf8', marginTop: '0.2rem' }}>
            {defaultMetrics.maxNestingDepth} levels
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
            Lines Analyzed: <strong>{defaultMetrics.lineCount}</strong>
          </div>
        </div>

        {/* Total Findings */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Findings</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f43f5e', marginTop: '0.2rem' }}>
            {defaultMetrics.issuesCount}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
            Security Risks: <strong style={{ color: '#fb7185' }}>{defaultMetrics.categoryCounts.Security}</strong>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Issue Category Distribution */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#06b6d4" />
            Issue Category Breakdown
          </h3>
          <Bar data={barData} options={barOptions} />
        </div>

        {/* Historical Score Trend */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={18} color="#6366f1" />
            Code Quality Trend Over Time
          </h3>
          <Line data={trendData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
      </div>
    </div>
  );
}
