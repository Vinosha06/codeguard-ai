# CodeGuard AI — AI-Powered Code Quality & Security Platform 🛡️

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v18-blue.svg)](https://react.dev/)
[![Monaco Editor](https://img.shields.io/badge/Monaco_Editor-VS_Code-purple.svg)](https://microsoft.github.io/monaco-editor/)
[![Gemini AI](https://img.shields.io/badge/AI-Gemini_2.5_Flash-orange.svg)](https://ai.google.dev/)

**CodeGuard AI** is an enterprise-grade AI developer productivity platform. It combines **multi-layer static AST code analysis** with **Gemini AI semantic reasoning** to identify bugs, security vulnerabilities (SQL Injection, XSS, hardcoded credentials), performance bottlenecks (N+1 database query loops, thread-safety risks), code smells, and cyclomatic complexity metrics.

The platform includes an interactive VS Code Monaco editor studio, a side-by-side **"Fix with AI"** refactoring diff viewer, an automated **GitHub PR & Webhook Reviewer**, quality score analytics dashboards, and historical review audit logs.

---

## ✨ Features

- 🖥️ **Interactive Code Studio**:
  - Embedded Monaco Editor (VS Code experience) supporting **Java, JavaScript, TypeScript, Python, C++, and SQL**.
  - Real-time line decoration markers highlighting critical and warning vulnerability lines.
  - Preset loader with real-world security flaws and single-click file uploader.

- 🔍 **Multi-Layer Code Review Engine**:
  - **Layer 1 (Static Analysis)**: AST inspection, complexity calculator, nesting depth auditor, and language static rules.
  - **Layer 2 (Gemini AI Semantic Analysis)**: Categorizes issues into 🐛 **Bugs**, 🔐 **Security**, 🧹 **Code Smells**, ⚡ **Performance**, and 📐 **Complexity**, generating a weighted 0-100 Quality Score.

- 🔧 **"Fix with AI" & Side-by-Side Diff Viewer**:
  - 1-click AI refactoring generation comparing `BEFORE` (original code) vs `AFTER` (AI refactored code) with a 1-click **Apply to Editor** button.

- 🔗 **GitHub Pull Request & Webhook Inspector**:
  - Simulated & real GitHub PR diff reviewer generating copyable **Markdown PR review comments** ready to post on GitHub PRs.

- 📊 **Quality Dashboard & Audit Trends**:
  - Overall quality score gauge, issue category distribution bar charts, and code quality progression line graphs powered by Chart.js.
  - Persistent review history log.

---

## 🏗️ System Architecture

```text
                    ┌───────────────────┐
                    │  React Web Client │
                    │ (Vite + Monaco +  │
                    │ Lucide + Charts)  │
                    └─────────┬─────────┘
                              │
                           REST API
                              │
                    ┌─────────▼─────────┐
                    │ Node/Express Server│
                    │ (Port 5000)       │
                    └──────┬─────┬──────┘
                           │     │
              ┌────────────┘     └─────────────┐
              ▼                                ▼
      ┌──────────────┐                 ┌──────────────┐
      │ Layer 1 AST  │                 │ Layer 2 AI   │
      │ Static Engine│                 │ Gemini API   │
      └──────────────┘                 └──────────────┘
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/YOUR_GITHUB_USERNAME/codeguard-ai.git
cd codeguard-ai

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables (Optional)

Create a `.env` file in `/server`:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: You can also configure your Gemini API Key directly in the UI via the "🔑 Set Gemini API Key" button).*

### 3. Run the Application

```bash
# Start backend server (Port 5000)
cd server
npm start

# In a new terminal, start frontend dev server (Port 5173)
cd client
npm run dev
```

Open **http://localhost:5173** in your web browser!

---

## 📄 Project Structure

```text
codeguard-ai/
├── server/
│   ├── server.js            # Express API server & routes
│   ├── analyzerEngine.js    # Multi-layer static & Gemini AI engine
│   ├── sampleCodes.js       # Vulnerability preset dataset
│   └── historyStore.js      # Persistent audit history store
├── client/
│   ├── src/
│   │   ├── components/      # Monaco Editor, Diff Modal, PR Reviewer, Dashboard
│   │   ├── App.jsx          # Application state & tab router
│   │   └── index.css        # Futuristic dark glassmorphism design system
│   └── vite.config.js       # Vite proxy config
└── README.md
```

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
