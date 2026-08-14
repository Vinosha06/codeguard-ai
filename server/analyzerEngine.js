/**
 * Multi-layer analysis engine for CodeGuard AI
 * Layer 1: Static Code Analysis & AST/Regex pattern rules
 * Layer 2: Gemini AI Semantic Analysis
 */


export async function analyzeCode({ code, language = 'java', fileName = 'Untitled', customApiKey }) {
  const codeStr = typeof code === 'string' ? code : (code ? String(code) : '');
  const lines = codeStr.split('\n');
  const lineCount = lines.length;

  // --- LAYER 1: STATIC ANALYSIS & METRICS ---
  const staticIssues = [];
  let cyclomaticComplexity = 1;
  let maxNestingDepth = 0;
  let currentNesting = 0;

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const trimmed = line.trim();

    // Track Nesting Depth
    const openBraces = (line.match(/\{/g) || []).length;
    const closeBraces = (line.match(/\}/g) || []).length;
    currentNesting += openBraces - closeBraces;
    if (currentNesting > maxNestingDepth) maxNestingDepth = currentNesting;

    // Track Cyclomatic Complexity triggers
    if (/\b(if|else if|while|for|switch|case|catch|&&|\|\|)\b/.test(trimmed)) {
      cyclomaticComplexity++;
    }

    // --- Universal Static Rules (Applicable across all uploaded code) ---
    if (/(password|secret|api_key|apikey|private_key|token)\s*[:=]\s*["'][^"']+["']/i.test(trimmed)) {
      staticIssues.push({
        id: `static-gen-secret-${lineNum}`,
        category: 'Security',
        severity: 'CRITICAL',
        line: lineNum,
        title: 'Hardcoded Secret Credential Detected',
        codeSnippet: trimmed,
        explanation: 'Hardcoding passwords, API tokens, or secrets directly in code creates severe security risks if committed to source control.',
        recommendation: 'Move credentials into environment variables or a secure secrets store.',
        suggestedCode: '// Load credential from environment variable\nconst API_KEY = process.env.API_KEY;'
      });
    }

    if (/catch\s*\([^)]*\)\s*\{\s*\}|except\s*:\s*pass/i.test(trimmed)) {
      staticIssues.push({
        id: `static-gen-catch-${lineNum}`,
        category: 'Code Smells',
        severity: 'WARNING',
        line: lineNum,
        title: 'Empty Exception Handler (Swallowed Error)',
        codeSnippet: trimmed,
        explanation: 'Catching exceptions without logging or re-throwing swallows critical errors silently.',
        recommendation: 'Log the exception or handle it explicitly.',
        suggestedCode: 'catch (Exception e) {\n    logger.error("Operation failed", e);\n}'
      });
    }

    if (/\b(eval|exec|system|shell_exec|Runtime\.getRuntime\(\)\.exec)\b/.test(trimmed) && !/process\.env/.test(trimmed)) {
      staticIssues.push({
        id: `static-gen-exec-${lineNum}`,
        category: 'Security',
        severity: 'CRITICAL',
        line: lineNum,
        title: 'Dynamic Execution / Shell Command Risk',
        codeSnippet: trimmed,
        explanation: 'Dynamic code evaluation or raw command execution can lead to Remote Code Execution (RCE) vulnerabilities.',
        recommendation: 'Avoid dynamic string execution or sanitize all arguments strictly.',
        suggestedCode: '// Avoid eval/exec or pass sanitized array arguments'
      });
    }

    if (/\/\/\s*(TODO|FIXME|HACK)|#\s*(TODO|FIXME|HACK)/i.test(trimmed)) {
      staticIssues.push({
        id: `static-gen-todo-${lineNum}`,
        category: 'Code Smells',
        severity: 'INFO',
        line: lineNum,
        title: 'Unresolved Technical Debt (TODO/FIXME)',
        codeSnippet: trimmed,
        explanation: 'Leftover TODO or FIXME annotations indicate incomplete implementation or unaddressed technical debt.',
        recommendation: 'Resolve the underlying requirement before releasing to production.',
        suggestedCode: trimmed.replace(/\/\/\s*(TODO|FIXME|HACK)/i, '// Resolved')
      });
    }

    // Static Rule Checks (Java)
    if (language === 'java') {
      if (/\.findById\([^)]+\)\.get\(\)/.test(trimmed)) {
        staticIssues.push({
          id: `static-java-opt-${lineNum}`,
          category: 'Bugs',
          severity: 'WARNING',
          line: lineNum,
          title: 'Unsafe Optional.get() usage',
          codeSnippet: trimmed,
          explanation: 'Calling Optional.get() directly without checking isPresent() will throw a NoSuchElementException if the value is empty.',
          recommendation: 'Use .orElseThrow() with a domain exception or handle with .ifPresent() / .map().',
          suggestedCode: line.replace(/\.get\(\)/, '.orElseThrow(() -> new NoSuchElementException("Resource not found"))')
        });
      }

      if (/"SELECT\s+.*'\s*\+\s*\w+/.test(trimmed) || /DriverManager\.getConnection/.test(trimmed)) {
        staticIssues.push({
          id: `static-java-sqli-${lineNum}`,
          category: 'Security',
          severity: 'CRITICAL',
          line: lineNum,
          title: 'Potential SQL Injection Vulnerability',
          codeSnippet: trimmed,
          explanation: 'Concatenating user input directly into SQL queries allows attackers to execute arbitrary SQL commands.',
          recommendation: 'Use PreparedStatements or JPA Parameterized Queries to bind variables safely.',
          suggestedCode: 'PreparedStatement stmt = conn.prepareStatement("SELECT * FROM users WHERE name = ?");\nstmt.setString(1, username);'
        });
      }

      if (/for\s*\(.*user.*:.*users\)/i.test(trimmed)) {
        staticIssues.push({
          id: `static-java-n1-${lineNum}`,
          category: 'Performance',
          severity: 'WARNING',
          line: lineNum,
          title: 'Potential N+1 Database Query Loop',
          codeSnippet: trimmed,
          explanation: 'Executing database queries inside a loop causes high network overhead and N+1 query execution bottlenecks.',
          recommendation: 'Batch fetch resources using IN queries or JOIN FETCH in your JPA repository before processing.',
          suggestedCode: 'List<User> detailedUsers = userRepository.findAllByIdWithOrders(userIds);'
        });
      }

      if (/private\s+List<.*>\s+\w+Database\s*=\s*new\s+ArrayList/i.test(trimmed) || /private\s+List<.*>\s+\w+\s*=\s*new\s+ArrayList/i.test(trimmed)) {
        staticIssues.push({
          id: `static-java-thread-${lineNum}`,
          category: 'Performance',
          severity: 'WARNING',
          line: lineNum,
          title: 'Non-Thread-Safe Collection in Shared Class State',
          codeSnippet: trimmed,
          explanation: 'Using ArrayList directly as a shared in-memory database field is not thread-safe and causes Race Conditions or ConcurrentModificationException in concurrent environments. In-memory list lookups also introduce O(N) performance bottlenecks.',
          recommendation: 'Use a ConcurrentHashMap<String, User> for O(1) constant time thread-safe lookups or an isolated JPA repository.',
          suggestedCode: 'private Map<String, User> userDatabase = new ConcurrentHashMap<>();'
        });
      }

      if (/this\.\w+\s*=\s*\w+;/i.test(trimmed) && !/Objects\.requireNonNull/i.test(trimmed)) {
        staticIssues.push({
          id: `static-java-null-assign-${lineNum}`,
          category: 'Bugs',
          severity: 'INFO',
          line: lineNum,
          title: 'Unchecked Null Parameter Assignment',
          codeSnippet: trimmed,
          explanation: 'Assigning constructor or setter arguments directly without null checking risks NullPointerExceptions during downstream access.',
          recommendation: 'Validate non-null parameters using Objects.requireNonNull(param, "Error message").',
          suggestedCode: line.replace(/this\.(\w+)\s*=\s*(\w+);/, 'this.$1 = Objects.requireNonNull($2, "$2 cannot be null");')
        });
      }
    }

    // Static Rule Checks (JavaScript / TypeScript)
    if (language === 'javascript' || language === 'typescript') {
      if (/(JWT_SECRET|secret|password|apiKey)\s*=\s*["'][^"']+["']/i.test(trimmed)) {
        staticIssues.push({
          id: `static-js-secret-${lineNum}`,
          category: 'Security',
          severity: 'CRITICAL',
          line: lineNum,
          title: 'Hardcoded Secret Credential Detected',
          codeSnippet: trimmed,
          explanation: 'Hardcoding secrets or private keys directly in source code risks exposing credentials in public repositories.',
          recommendation: 'Store sensitive credentials in environment variables using process.env or secret vaults.',
          suggestedCode: 'const JWT_SECRET = process.env.JWT_SECRET;'
        });
      }

      if (/"SELECT\s+.*'\s*\+\s*\w+/.test(trimmed)) {
        staticIssues.push({
          id: `static-js-sqli-${lineNum}`,
          category: 'Security',
          severity: 'CRITICAL',
          line: lineNum,
          title: 'SQL Injection via String Concatenation',
          codeSnippet: trimmed,
          explanation: 'User input dynamically concatenated into a database query can compromise database integrity.',
          recommendation: 'Use parameterized queries with placeholder bindings ($1, ?).',
          suggestedCode: 'const query = "SELECT * FROM users WHERE username = $1 AND password = $2";\ndb.query(query, [username, password]);'
        });
      }

      if (/\.then\(.*\)(?!\s*\.catch)/.test(trimmed)) {
        staticIssues.push({
          id: `static-js-promise-${lineNum}`,
          category: 'Code Smells',
          severity: 'INFO',
          line: lineNum,
          title: 'Unhandled Promise Rejection Risk',
          codeSnippet: trimmed,
          explanation: 'Promise chains without a .catch() handler can suppress runtime failures silently or crash the Node process.',
          recommendation: 'Attach a .catch() handler or use async/await inside a try/catch block.',
          suggestedCode: 'return fetch(...) \n  .then(res => res.json())\n  .catch(err => console.error("Fetch failed:", err));'
        });
      }
    }

    // Static Rule Checks (Python)
    if (language === 'python') {
      if (/os\.system\(.*(\+|\%).*\)/.test(trimmed)) {
        staticIssues.push({
          id: `static-py-cmd-${lineNum}`,
          category: 'Security',
          severity: 'CRITICAL',
          line: lineNum,
          title: 'Command Injection Vulnerability',
          codeSnippet: trimmed,
          explanation: 'Executing system shell commands constructed with dynamic strings allows arbitrary command injection.',
          recommendation: 'Use the subprocess module with explicit argument lists instead of shell=True.',
          suggestedCode: 'subprocess.run(["tar", "-czf", output_file, source_dir], check=True)'
        });
      }

      if (/pickle\.loads\(/.test(trimmed)) {
        staticIssues.push({
          id: `static-py-pickle-${lineNum}`,
          category: 'Security',
          severity: 'CRITICAL',
          line: lineNum,
          title: 'Insecure Deserialization via pickle',
          codeSnippet: trimmed,
          explanation: 'Unpickling untrusted data can lead to remote code execution.',
          recommendation: 'Use safer serialization formats like JSON, Protocol Buffers, or HMAC signatures.',
          suggestedCode: 'user_data = json.loads(session_data)'
        });
      }

      if (/except\s*:/.test(trimmed)) {
        staticIssues.push({
          id: `static-py-bare-except-${lineNum}`,
          category: 'Code Smells',
          severity: 'WARNING',
          line: lineNum,
          title: 'Bare Exception Handler',
          codeSnippet: trimmed,
          explanation: 'A bare except clause catches SystemExit and KeyboardInterrupt, obscuring critical runtime errors.',
          recommendation: 'Catch explicit exception types like Exception or specific ValueError/KeyError.',
          suggestedCode: 'except Exception as e:\n    logger.error(f"Failed to fetch user email: {e}")'
        });
      }
    }

    // Static Rule Checks (SQL)
    if (language === 'sql') {
      if (/SELECT\s+\*/i.test(trimmed)) {
        staticIssues.push({
          id: `static-sql-star-${lineNum}`,
          category: 'Performance',
          severity: 'WARNING',
          line: lineNum,
          title: 'SELECT * Anti-pattern',
          codeSnippet: trimmed,
          explanation: 'Selecting all columns increases network payload, disables covering indexes, and breaks schema changes.',
          recommendation: 'Explicitly list required column names in the SELECT clause.',
          suggestedCode: 'SELECT o.id, o.created_at, u.email'
        });
      }

      if (/LIKE\s+['"]%.*['"]/i.test(trimmed)) {
        staticIssues.push({
          id: `static-sql-like-${lineNum}`,
          category: 'Performance',
          severity: 'WARNING',
          line: lineNum,
          title: 'Non-Sargable Leading Wildcard Search',
          codeSnippet: trimmed,
          explanation: 'Using % at the beginning of a LIKE pattern prevents B-tree index usage, forcing a full table scan.',
          recommendation: 'Use full-text search indexes or search without a leading wildcard if possible.',
          suggestedCode: 'WHERE u.email LIKE \'gmail.com%\' -- or use FULLTEXT INDEX'
        });
      }
    }
  });

  // Calculate complexity rating
  let complexityRating = 'Low';
  if (cyclomaticComplexity > 10 || maxNestingDepth > 4) complexityRating = 'High ⚠️';
  else if (cyclomaticComplexity > 5 || maxNestingDepth > 2) complexityRating = 'Medium';

  // --- LAYER 2: GEMINI AI SEMANTIC ANALYSIS ---
  let aiIssues = [];
  let aiSummary = "";
  let overallScore = 100;

  const apiKey = customApiKey || process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are CodeGuard AI, an expert static and security code reviewer.
Analyze the following ${language.toUpperCase()} code for bugs, security vulnerabilities, performance bottlenecks, code smells, and quality score.

Code:
\`\`\`${language}
${code}
\`\`\`

Return ONLY a valid JSON object matching this schema (do not wrap in markdown quotes if possible):
{
  "score": number (0-100),
  "summary": "Short 1-2 sentence overall verdict",
  "issues": [
    {
      "id": "ai-1",
      "category": "Bugs" | "Security" | "Code Smells" | "Performance" | "Style",
      "severity": "CRITICAL" | "WARNING" | "INFO",
      "line": number,
      "title": "Short title",
      "codeSnippet": "the exact problem line",
      "explanation": "Clear explanation of why this is a risk",
      "recommendation": "Best practice fix suggestion",
      "suggestedCode": "Replacement code snippet"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const responseText = response.text || '';
      const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanedJson);

      overallScore = parsed.score ?? 85;
      aiSummary = parsed.summary || "AI analysis completed successfully.";
      aiIssues = parsed.issues || [];
    } catch (err) {
      console.warn("Gemini API call failed or unconfigured, falling back to rule engine AI synthesis:", err.message);
      aiSummary = "Analyzed via CodeGuard AI Multi-Layer Rule Engine.";
    }
  }

  // Combine Layer 1 & Layer 2 issues, avoiding duplicate lines
  const combinedIssues = [...staticIssues];
  aiIssues.forEach(aiIss => {
    if (!combinedIssues.some(sIss => sIss.line === aiIss.line && sIss.category === aiIss.category)) {
      combinedIssues.push(aiIss);
    }
  });

  // Calculate Weighted Quality Score if not computed by Gemini
  if (!apiKey || aiIssues.length === 0) {
    let penalty = 0;
    combinedIssues.forEach(iss => {
      if (iss.severity === 'CRITICAL') penalty += 18;
      else if (iss.severity === 'WARNING') penalty += 8;
      else penalty += 3;
    });
    if (cyclomaticComplexity > 10) penalty += 10;

    overallScore = Math.max(25, Math.min(100, 100 - penalty));
    aiSummary = overallScore >= 85 
      ? "Code demonstrates solid baseline quality with minor recommendations."
      : overallScore >= 70
      ? "Moderate code quality issues detected. Security and refactoring recommended."
      : "Critical security vulnerabilities and maintenance risks detected.";
  }

  // Count category metrics
  const categoryCounts = {
    Bugs: combinedIssues.filter(i => i.category === 'Bugs').length,
    Security: combinedIssues.filter(i => i.category === 'Security').length,
    CodeSmells: combinedIssues.filter(i => i.category === 'Code Smells').length,
    Performance: combinedIssues.filter(i => i.category === 'Performance').length,
    Style: combinedIssues.filter(i => i.category === 'Style').length,
  };

  return {
    score: overallScore,
    summary: aiSummary,
    metrics: {
      lineCount,
      cyclomaticComplexity,
      maxNestingDepth,
      complexityRating,
      issuesCount: combinedIssues.length,
      categoryCounts
    },
    issues: combinedIssues,
    analyzedAt: new Date().toISOString()
  };
}

export async function generateAIFix({ code, issue, language, customApiKey }) {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are CodeGuard AI code refactoring assistant.
Refactor the following ${language} code to resolve this specific issue:
Issue Title: ${issue.title}
Category: ${issue.category}
Explanation: ${issue.explanation}
Problem Line (${issue.line}): ${issue.codeSnippet}

Original Code:
\`\`\`${language}
${code}
\`\`\`

Return ONLY the refactored, corrected whole source code. Do not include markdown preamble or conversational text outside code block.`;

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const fixedCode = (res.text || '').replace(/```[a-z]*/gi, '').trim();
      return fixedCode;
    } catch (e) {
      console.warn("AI fix fallback triggered:", e.message);
    }
  }

  // Fallback intelligent replacer if no API key
  const lines = code.split('\n');
  if (issue.line && issue.line <= lines.length) {
    if (issue.suggestedCode) {
      lines[issue.line - 1] = `    // [CodeGuard AI Auto-Fix]\n    ` + issue.suggestedCode;
    } else {
      lines[issue.line - 1] = `    // TODO: [CodeGuard AI] Refactor line to resolve: ${issue.title}\n` + lines[issue.line - 1];
    }
  }
  return lines.join('\n');
}
