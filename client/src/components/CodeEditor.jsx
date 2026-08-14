import React, { useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Upload, FileCode, Sparkles, RefreshCw } from 'lucide-react';

export default function CodeEditor({
  code,
  setCode,
  language,
  setLanguage,
  fileName,
  setFileName,
  onAnalyze,
  isAnalyzing,
  presets = {},
  issues = []
}) {
  const editorRef = useRef(null);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    // Apply issue line decorations in Monaco
    if (issues && issues.length > 0) {
      const decorations = issues.map(iss => ({
        range: new monaco.Range(iss.line, 1, iss.line, 1),
        options: {
          isWholeLine: true,
          className: iss.severity === 'CRITICAL' ? 'monaco-line-critical' : 'monaco-line-warning',
          glyphMarginClassName: iss.severity === 'CRITICAL' ? 'monaco-glyph-critical' : 'monaco-glyph-warning',
          hoverMessage: { value: `**${iss.severity}**: ${iss.title}\n\n${iss.explanation}` }
        }
      }));
      editor.deltaDecorations([], decorations);
    }
  };

  const handlePresetSelect = (key) => {
    const preset = presets[key];
    if (preset) {
      setCode(preset.code);
      setLanguage(preset.language);
      setFileName(preset.name);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      const ext = file.name.split('.').pop().toLowerCase();
      let detectedLang = language;
      if (ext === 'js' || ext === 'jsx') detectedLang = 'javascript';
      else if (ext === 'ts' || ext === 'tsx') detectedLang = 'typescript';
      else if (ext === 'py') detectedLang = 'python';
      else if (ext === 'java') detectedLang = 'java';
      else if (ext === 'sql') detectedLang = 'sql';
      else if (ext === 'cpp' || ext === 'c' || ext === 'h' || ext === 'hpp') detectedLang = 'cpp';
      
      setLanguage(detectedLang);

      const reader = new FileReader();
      reader.onload = (evt) => {
        const fileContent = evt.target.result;
        setCode(fileContent);
        // Automatically trigger analysis on upload!
        if (onAnalyze) {
          onAnalyze(fileContent, detectedLang, file.name);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Editor Header Toolbar */}
      <div style={{
        padding: '0.75rem 1.25rem',
        borderBottom: '1px solid var(--border-color)',
        background: 'rgba(0,0,0,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        {/* Left Toolbar: File Name & Language Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#38bdf8', fontWeight: 600, fontSize: '0.9rem' }}>
            <FileCode size={18} />
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-main)',
                fontWeight: 600,
                fontSize: '0.9rem',
                fontFamily: 'var(--font-mono)',
                outline: 'none'
              }}
            />
          </div>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.85rem',
              fontWeight: 500,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="java">Java</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="sql">SQL</option>
          </select>
        </div>

        {/* Right Toolbar: Preset Samples, Upload & Analyze CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {/* Preset Loader Dropdown */}
          <select
            onChange={(e) => handlePresetSelect(e.target.value)}
            defaultValue=""
            style={{
              background: 'rgba(99, 102, 241, 0.12)',
              color: '#a5b4fc',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '8px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.83rem',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            <option value="" disabled>⚡ Load Vulnerability Presets</option>
            {Object.keys(presets).map(key => (
              <option key={key} value={key}>{presets[key].name}</option>
            ))}
          </select>

          {/* Upload Button */}
          <label className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
            <Upload size={14} />
            Upload
            <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>

          {/* Analyze Code Button */}
          <button
            onClick={() => onAnalyze()}
            disabled={isAnalyzing}
            className="btn-primary"
            style={{ padding: '0.45rem 1.1rem', fontSize: '0.88rem' }}
          >
            {isAnalyzing ? (
              <>
                <RefreshCw size={16} className="spin-animation" style={{ animation: 'spin 1s linear infinite' }} />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Analyze Code
              </>
            )}
          </button>
        </div>
      </div>

      {/* Monaco Code Editor Area */}
      <div style={{ flex: 1, minHeight: '420px', position: 'relative' }}>
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(value) => setCode(value || '')}
          theme="vs-dark"
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            fontFamily: 'var(--font-mono)',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            lineNumbersMinChars: 3
          }}
        />
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
