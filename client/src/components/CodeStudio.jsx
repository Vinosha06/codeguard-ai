import React from 'react';
import CodeEditor from './CodeEditor';
import IssueList from './IssueList';
import { ShieldCheck, Bug, Zap, ShieldAlert, Sparkles } from 'lucide-react';

export default function CodeStudio({
  code,
  setCode,
  language,
  setLanguage,
  fileName,
  setFileName,
  onAnalyze,
  isAnalyzing,
  presets,
  analysisResult,
  onTriggerFix
}) {
  const result = analysisResult || {};
  const score = result.score ?? 82;
  const metrics = result.metrics || {
    categoryCounts: { Bugs: 2, Security: 1, CodeSmells: 4, Performance: 2, Style: 1 },
    complexityRating: 'Medium'
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>
      {/* Left Column: Monaco Code Editor */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <CodeEditor
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          fileName={fileName}
          setFileName={setFileName}
          onAnalyze={onAnalyze}
          isAnalyzing={isAnalyzing}
          presets={presets}
          issues={result.issues || []}
        />
      </div>

      {/* Right Column: Analysis Results Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto', paddingRight: '0.25rem' }}>
        {/* Score & Category Summary Card */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          {result.error && (
            <div style={{
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#fb7185',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              fontSize: '0.88rem',
              marginBottom: '1rem',
              fontWeight: 600
            }}>
              ⚠️ {result.error} {result.details ? `: ${result.details}` : ''}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Code Quality Score</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: score >= 85 ? '#34d399' : score >= 70 ? '#fbbf24' : '#fb7185', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                {score} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 100</span>
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border-color)',
              padding: '0.5rem 0.85rem',
              borderRadius: '10px',
              textAlign: 'right'
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Complexity</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f59e0b' }}>{metrics.complexityRating}</div>
            </div>
          </div>

          {/* AI Verdict Summary Banner */}
          {result.summary && (
            <div style={{
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              fontSize: '0.84rem',
              color: '#c7d2fe',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Sparkles size={16} color="#a5b4fc" />
              <span>{result.summary}</span>
            </div>
          )}

          {/* Category Count Chips */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.4rem', textAlign: 'center' }}>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '0.4rem', borderRadius: '6px', fontSize: '0.75rem' }}>
              <div style={{ color: '#fbbf24', fontWeight: 700 }}>{metrics.categoryCounts?.Bugs || 0}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Bugs</div>
            </div>

            <div style={{ background: 'rgba(244, 63, 94, 0.1)', padding: '0.4rem', borderRadius: '6px', fontSize: '0.75rem' }}>
              <div style={{ color: '#fb7185', fontWeight: 700 }}>{metrics.categoryCounts?.Security || 0}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Security</div>
            </div>

            <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '0.4rem', borderRadius: '6px', fontSize: '0.75rem' }}>
              <div style={{ color: '#c084fc', fontWeight: 700 }}>{metrics.categoryCounts?.CodeSmells || 0}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Smells</div>
            </div>

            <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '0.4rem', borderRadius: '6px', fontSize: '0.75rem' }}>
              <div style={{ color: '#38bdf8', fontWeight: 700 }}>{metrics.categoryCounts?.Performance || 0}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Perf</div>
            </div>

            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '0.4rem', borderRadius: '6px', fontSize: '0.75rem' }}>
              <div style={{ color: '#34d399', fontWeight: 700 }}>{metrics.categoryCounts?.Style || 0}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Style</div>
            </div>
          </div>
        </div>

        {/* Issue Cards Component */}
        <IssueList issues={result.issues || []} onTriggerFix={onTriggerFix} />
      </div>
    </div>
  );
}
