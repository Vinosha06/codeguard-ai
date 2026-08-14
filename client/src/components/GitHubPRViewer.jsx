import React, { useState } from 'react';
import { GitPullRequest, GitBranch, GitCommit, FileCode, CheckCircle2, AlertTriangle, Copy, Check, MessageSquareCode, Sparkles } from 'lucide-react';

export default function GitHubPRViewer() {
  const [repo, setRepo] = useState('acme/auth-service');
  const [prNumber, setPrNumber] = useState(27);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [prResult, setPrResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyzePR = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/github/pr-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo, prNumber: Number(prNumber) })
      });
      const data = await res.json();
      setPrResult(data);
    } catch (e) {
      console.error("PR Analysis failed:", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyComment = () => {
    if (prResult?.githubMarkdownComment) {
      navigator.clipboard.writeText(prResult.githubMarkdownComment);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Banner & PR Selector Form */}
      <div className="glass-panel" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <GitPullRequest size={24} color="#06b6d4" />
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>GitHub Pull Request Automated AI Inspector</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Connect your GitHub workflow or test automated PR code review comments via Webhooks.
            </p>
          </div>

          <button onClick={handleAnalyzePR} disabled={isAnalyzing} className="btn-primary">
            <Sparkles size={16} />
            {isAnalyzing ? "Triggering PR Webhook..." : "Run PR AI Review"}
          </button>
        </div>

        {/* Input Controls */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginTop: '1.25rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-color)'
        }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Repository (org/repo)
            </label>
            <input
              type="text"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.55rem 0.85rem',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem'
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Pull Request #
            </label>
            <input
              type="number"
              value={prNumber}
              onChange={(e) => setPrNumber(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.55rem 0.85rem',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem'
              }}
            />
          </div>
        </div>
      </div>

      {/* PR Results View */}
      {prResult && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* PR Details & Score Card */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <GitBranch size={18} color="#a5b4fc" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Pull Request #{prResult.prNumber}</h3>
              </div>
              <span className={prResult.score >= 80 ? 'badge-info' : 'badge-warning'}>
                {prResult.score >= 80 ? 'APPROVED' : 'CHANGES REQUESTED'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', margin: '1.5rem 0' }}>
              <div style={{
                width: '90px',
                height: '90px',
                borderRadius: '50%',
                background: `conic-gradient(#6366f1 ${prResult.score * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 20px var(--primary-glow)'
              }}>
                <div style={{
                  width: '74px',
                  height: '74px',
                  borderRadius: '50%',
                  background: 'var(--bg-dark)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800 }}>{prResult.score}</span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>/ 100</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Files Changed: <strong style={{ color: 'white' }}>{prResult.filesChanged} files</strong></div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Total Findings: <strong style={{ color: '#f87171' }}>{prResult.metrics.issuesCount} issues</strong>
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Complexity: <strong style={{ color: '#fbbf24' }}>{prResult.metrics.complexityRating}</strong>
                </div>
              </div>
            </div>

            {/* Issue Category Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.82rem' }}>
                🐛 Bugs: <strong>{prResult.metrics.categoryCounts.Bugs}</strong>
              </div>
              <div style={{ background: 'rgba(244, 63, 94, 0.08)', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.82rem', color: '#fb7185' }}>
                🔐 Security: <strong>{prResult.metrics.categoryCounts.Security}</strong>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.82rem' }}>
                🧹 Code Smells: <strong>{prResult.metrics.categoryCounts.CodeSmells}</strong>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.82rem' }}>
                ⚡ Performance: <strong>{prResult.metrics.categoryCounts.Performance}</strong>
              </div>
            </div>
          </div>

          {/* GitHub Markdown Comment Auto-Generator */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquareCode size={18} color="#10b981" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Auto-Generated PR Review Comment</h3>
              </div>

              <button onClick={handleCopyComment} className="btn-secondary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}>
                {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy Markdown"}
              </button>
            </div>

            <div style={{
              flex: 1,
              background: 'rgba(0,0,0,0.5)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '1rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.82rem',
              color: '#d1d5db',
              overflowY: 'auto',
              maxHeight: '340px'
            }}>
              <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{prResult.githubMarkdownComment}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
