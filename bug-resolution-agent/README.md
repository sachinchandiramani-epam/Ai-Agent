# bug-resolution-agent

A standalone agent that fetches an Azure DevOps ticket, compares it against your project's flow-specification documents and source code, and produces a structured bug-analysis report using Claude AI.

---

## How it works

```
ticket-id
    │
    ▼
Azure DevOps API ──► TicketDetails
                          │
    ┌─────────────────────┤
    │                     │
    ▼                     ▼
docs/**/*.md        src/**/*.{ts,tsx}
(flow specs)        (source code)
    │                     │
    └──────────┬──────────┘
               ▼
         Claude (Opus)
         flowAnalyzer
               │
               ▼
     reports/<id>-<timestamp>.md
```

1. **Fetch** — pulls the work item from Azure DevOps REST API
2. **Build context** — reads all `*.md` docs and `src/**` TypeScript files
3. **Analyse** — sends everything to Claude with a structured prompt
4. **Report** — writes a Markdown report with root cause, affected files, missing requirements, recommendations, and proposed code fixes

---

## Setup

### 1. Copy the env file

```bash
cp .env.example .env
```

Fill in your credentials:

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Claude API key — [console.anthropic.com](https://console.anthropic.com) |
| `AZURE_DEVOPS_URL` | Work-items base URL: `https://dev.azure.com/{org}/{project}/_apis/wit/workitems` |
| `AZURE_PAT` | Azure DevOps personal access token with **Work Items (Read)** scope |

Optional overrides (defaults shown):

| Variable | Default |
|----------|---------|
| `CLAUDE_MODEL` | `claude-opus-4-8` |
| `SRC_PATH` | `src` |
| `DOCS_PATH` | `docs` |
| `REPORTS_PATH` | `reports` |

### 2. Install dependencies

```bash
npm install
```

### 3. Place this agent inside your project

Drop the `bug-resolution-agent/` folder into the root of the target project so that the relative `SRC_PATH` and `DOCS_PATH` point to the right directories, then run from inside the agent folder.

---

## Usage

```bash
# Run directly with ts-node
npm start <ticket-id>

# Example
npm start 12345
```

Output is written to `reports/<ticket-id>-<timestamp>.md`.

---

## Project structure

```
bug-resolution-agent/
├── src/
│   ├── index.ts                  # CLI entry point
│   ├── config.ts                 # Env loading and validation
│   ├── types/
│   │   └── index.ts              # Shared TypeScript interfaces
│   ├── tickets/
│   │   └── azureClient.ts        # Azure DevOps REST client
│   ├── analyzers/
│   │   ├── findFiles.ts          # Glob helpers for source + docs
│   │   ├── buildContext.ts       # Assembles ticket + code + docs
│   │   └── flowAnalyzer.ts       # Claude-powered analysis
│   └── reports/
│       └── generateReport.ts     # Markdown report writer
├── reports/                      # Generated reports (git-ignored)
├── .env.example
├── package.json
└── tsconfig.json
```

---

## Report format

Each report contains:

- **Ticket details** — title, type, state, priority, assignee, tags
- **Root cause** — precise explanation of the bug
- **Affected files** — list of files that need changes
- **Missing requirements** — spec items not implemented
- **Recommendations** — ordered action list
- **Proposed fixes** — per-file descriptions with optional code snippets

---

## Extending

| What | Where |
|------|-------|
| Support Jira/GitHub Issues | Add a new client in `src/tickets/` and call it from `buildContext.ts` |
| Add more file types | Pass extensions to `findSourceFiles()` in `findFiles.ts` |
| Change the Claude model | Set `CLAUDE_MODEL` in `.env` |
| Change the analysis prompt | Edit `SYSTEM_PROMPT` and `buildPrompt()` in `flowAnalyzer.ts` |
