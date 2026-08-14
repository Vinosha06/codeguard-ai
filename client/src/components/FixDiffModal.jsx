import React from 'react';
import { X, Check, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export default function FixDiffModal({ isOpen, onClose, originalCode, refactoredCode, issue, onApplyFix }) {
  if (!isOpen) return null;

  const origLines = (originalCode || '').split('\n');
  const refactorLines = (refactoredCode || '').split('\n');

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'rgba(0,0,0,0.85)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '1100px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid var(--border-accent)',
        boxShadow: '0 0 40px rgba(99, 102, 241, 0.3)'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--border-color)',
          background: 'rgba(99, 102, 241, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Sparkles size={20} color="white" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
                🔧 Fix with AI — Refactoring Comparison
              </h2>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Resolving Issue: <span style={{ color: '#f87171', fontWeight: 600 }}>{issue?.title}</span> (Line {issue?.line})
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.3rem',
              borderRadius: '6px'
            }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Issue Rationale Banner */}
        <div style={{
          padding: '0.85rem 1.5rem',
          background: 'rgba(255, 255, 255, 0.02)',
          borderBottom: '1px solid var(--border-color)',
          fontSize: '0.88rem',
          color: 'var(--text-main)'
        }}>
          <strong style={{ color: '#38bdf8' }}>AI Solution Context: </strong>
          {issue?.explanation || "The AI refactored your code to eliminate safety risks and optimize maintainability."}
        </div>

        {/* Side-by-Side Diff Viewer Body */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1px',
          background: 'var(--border-color)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.84rem'
        }}>
          {/* Left Column: BEFORE (Original) */}
          <div style={{ background: 'rgba(11, 15, 25, 0.95)', padding: '1rem' }}>
            <div style={{
              fontWeight: 700,
              fontSize: '0.8rem',
              color: '#ef4444',
              marginBottom: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span>🔴 BEFORE (Original Code)</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{origLines.length} lines</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              {origLines.map((line, idx) => {
                const isProblemLine = issue && issue.line === (idx + 1);
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      background: isProblemLine ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
                      padding: '0.15rem 0.4rem',
                      borderRadius: '4px',
                      color: isProblemLine ? '#fca5a5' : '#d1d5db'
                    }}
                  >
                    <span style={{ width: '28px', color: 'var(--text-dim)', userSelect: 'none', textAlign: 'right' }}>{idx + 1}</span>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{line || ' '}</pre>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: AFTER (Refactored) */}
          <div style={{ background: 'rgba(11, 15, 25, 0.95)', padding: '1rem' }}>
            <div style={{
              fontWeight: 700,
              fontSize: '0.8rem',
              color: '#10b981',
              marginBottom: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span>🟢 AFTER (AI Refactored Code)</span>
              <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 600 }}>Validated Safe</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              {refactorLines.map((line, idx) => {
                const isChangedLine = issue && issue.line === (idx + 1);
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      background: isChangedLine ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                      padding: '0.15rem 0.4rem',
                      borderRadius: '4px',
                      color: isChangedLine ? '#6ee7b7' : '#d1d5db'
                    }}
                  >
                    <span style={{ width: '28px', color: '#059669', userSelect: 'none', textAlign: 'right' }}>{idx + 1}</span>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{line || ' '}</pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid var(--border-color)',
          background: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>

          <button
            onClick={() => onApplyFix(refactoredCode)}
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)' }}
          >
            <Check size={18} />
            Apply Refactored Code to Editor
          </button>
        </div>
      </div>
    </div>
  );
}
