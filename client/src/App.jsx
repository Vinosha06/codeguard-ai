import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CodeStudio from './components/CodeStudio';
import GitHubPRViewer from './components/GitHubPRViewer';
import MetricsDashboard from './components/MetricsDashboard';
import HistoryLog from './components/HistoryLog';
import FixDiffModal from './components/FixDiffModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('studio');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('java');
  const [fileName, setFileName] = useState('UserService.java');
  const [presets, setPresets] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [apiKey, setApiKey] = useState(localStorage.getItem('GEMINI_API_KEY') || '');

  // Modal State for "Fix with AI" Diff Viewer
  const [fixModalOpen, setFixModalOpen] = useState(false);
  const [currentFixData, setCurrentFixData] = useState(null);

  // Load Presets & History on initial mount
  useEffect(() => {
    fetchPresets();
    fetchHistory();
  }, []);

  const fetchPresets = async () => {
    try {
      const res = await fetch('/api/presets');
      const data = await res.json();
      setPresets(data);
      if (data.java) {
        setCode(data.java.code);
        setLanguage(data.java.language);
        setFileName(data.java.name);
      }
    } catch (err) {
      console.error("Failed to load presets:", err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const handleAnalyze = async (customCode, customLang, customFile) => {
    setIsAnalyzing(true);
    const targetCode = typeof customCode === 'string' ? customCode : code;
    const targetLang = typeof customLang === 'string' ? customLang : language;
    const targetFile = typeof customFile === 'string' ? customFile : fileName;

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: targetCode, language: targetLang, fileName: targetFile, apiKey })
      });
      const data = await res.json();
      if (!res.ok) {
        setAnalysisResult({ error: data.error || "Analysis failed", details: data.details });
      } else {
        setAnalysisResult(data);
      }
      fetchHistory(); // Refresh history log
    } catch (err) {
      console.error("Analysis failed:", err);
      setAnalysisResult({ error: "Network or Server Error while analyzing code" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTriggerFix = async (issue) => {
    try {
      const res = await fetch('/api/fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, issue, language, apiKey })
      });
      const data = await res.json();
      setCurrentFixData(data);
      setFixModalOpen(true);
    } catch (err) {
      console.error("Fix request failed:", err);
    }
  };

  const handleApplyFix = (refactoredCode) => {
    setCode(refactoredCode);
    setFixModalOpen(false);
    // Automatically re-run analysis to show cleared issue!
    setTimeout(() => {
      handleAnalyze();
    }, 300);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} apiKey={apiKey} setApiKey={setApiKey} />

      <main style={{ flex: 1, padding: '1.5rem 2rem', maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
        {activeTab === 'studio' && (
          <CodeStudio
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
            fileName={fileName}
            setFileName={setFileName}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            presets={presets}
            analysisResult={analysisResult}
            onTriggerFix={handleTriggerFix}
          />
        )}

        {activeTab === 'github' && <GitHubPRViewer />}

        {activeTab === 'dashboard' && (
          <MetricsDashboard
            metrics={analysisResult?.metrics}
            score={analysisResult?.score}
            history={history}
          />
        )}

        {activeTab === 'history' && <HistoryLog history={history} />}
      </main>

      {/* Side-by-Side Fix with AI Modal */}
      <FixDiffModal
        isOpen={fixModalOpen}
        onClose={() => setFixModalOpen(false)}
        originalCode={currentFixData?.originalCode}
        refactoredCode={currentFixData?.refactoredCode}
        issue={currentFixData?.issue}
        onApplyFix={handleApplyFix}
      />
    </div>
  );
}
