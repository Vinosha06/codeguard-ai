import React, { useState } from 'react';
import { ShieldCheck, Code, GitPullRequest, BarChart3, History, Sparkles, Key, Check } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, apiKey, setApiKey }) {
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey || '');

  const tabs = [
    { id: 'studio', label: 'Code Studio', icon: Code },
    { id: 'github', label: 'GitHub PR Reviewer', icon: GitPullRequest, badge: '⭐ PR Webhook' },
    { id: 'dashboard', label: 'Quality Dashboard', icon: BarChart3 },
    { id: 'history', label: 'Review History', icon: History }
  ];

  const handleSaveKey = () => {
    setApiKey(tempKey.trim());
    localStorage.setItem('GEMINI_API_KEY', tempKey.trim());
    setShowKeyModal(false);
  };

  return (
    <>
      <nav style={{
        borderBottom: '1px solid var(--border-color)',
        background: 'rgba(11, 15, 25, 0.85)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '0.85rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(99, 102, 241, 0.4)'
          }}>
            <ShieldCheck size={22} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              CodeGuard <span style={{ color: '#06b6d4' }}>AI</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              AI Code Quality & Security Platform
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          background: 'rgba(255, 255, 255, 0.03)',
          padding: '0.3rem',
          borderRadius: '12px',
          border: '1px solid var(--border-color)'
        }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: isActive ? 'var(--primary)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-muted)',
                  border: 'none',
                  padding: '0.55rem 1.1rem',
                  borderRadius: '9px',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 4px 12px var(--primary-glow)' : 'none'
                }}
              >
                <Icon size={16} />
                {tab.label}
                {tab.badge && (
                  <span style={{
                    fontSize: '0.68rem',
                    background: 'rgba(6, 182, 212, 0.2)',
                    color: '#38bdf8',
                    padding: '0.1rem 0.4rem',
                    borderRadius: '4px',
                    border: '1px solid rgba(6, 182, 212, 0.4)'
                  }}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Engine Status Badge & API Key Config */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            onClick={() => setShowKeyModal(true)}
            style={{
              background: apiKey ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
              color: apiKey ? '#34d399' : '#a5b4fc',
              border: `1px solid ${apiKey ? 'rgba(16, 185, 129, 0.3)' : 'rgba(99, 102, 241, 0.3)'}`,
              padding: '0.4rem 0.8rem',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Key size={14} />
            {apiKey ? "Gemini Key Configured ✓" : "🔑 Set Gemini API Key"}
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.8rem',
            background: 'rgba(16, 185, 129, 0.1)',
            color: '#34d399',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            padding: '0.4rem 0.8rem',
            borderRadius: '20px'
          }}>
            <Sparkles size={14} />
            <span>Multi-Layer Engine Active</span>
          </div>
        </div>
      </nav>

      {/* API Key Modal */}
      {showKeyModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Key size={20} color="#6366f1" />
              Configure Gemini API Key
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: '1.45' }}>
              Add your Gemini API Key to enable <strong>Live LLM Deep Reasoning (Gemini 2.5 Flash)</strong> for any custom code snippet or file uploaded to CodeGuard AI!
            </p>

            <input
              type="password"
              placeholder="Paste your GEMINI_API_KEY here..."
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.65rem 0.85rem',
                color: 'white',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.88rem',
                outline: 'none',
                marginBottom: '1.25rem'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button onClick={() => setShowKeyModal(false)} className="btn-secondary">
                Cancel
              </button>

              <button onClick={handleSaveKey} className="btn-primary">
                <Check size={16} />
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
