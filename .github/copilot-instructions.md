# SM Dashboard — GitHub Copilot Context

## Who you are helping
Arnay Gupta (argupta@cotality.com) — Scrum Master for insurance engineering teams at Cotality (CoreLogic).

## Workspace
This workspace contains a Scrum Master dashboard and tooling for two Jira/Driveway engineering organisations:
- **insurance_uw_aus** — Underwriting Australia (17 components, 13 on SonarQube)
- **insurance_claims_aus** — Claims Australia (5 components, NONE on SonarQube — action required)

## Dashboard
- Runs at **http://localhost:4000**
- Start with: `cd C:\Work\BMAD\docs && node proxy-server.js`
- Source: `C:\Work\BMAD\docs\jira-dashboard.html`
- Jira board: `https://corelogic-asia.atlassian.net`

## MCP Tools available (`sm-dashboard` server)
Use these tools to answer questions about sprint and code quality data:

| Tool | Description |
|---|---|
| `get_active_sprint` | Current active sprint details |
| `get_sprint_summary` | Sprint velocity, status breakdown, team workload |
| `get_sprint_issues` | All issues in a sprint (use `"active"` for current) |
| `search_jira_issues` | Run any JQL query against Jira |
| `get_code_quality` | SonarQube metrics per org (filter: all/failing/passing/no_sonar) |
| `get_worst_components` | Top N worst components by bugs/vulnerabilities/codeSmells |

## Code quality key facts (as of May 8 2026)
- **insurance_uw_aus**: 8 failing quality gates, 3,077 bugs, 20 vulnerabilities, 55,657 code smells
- Worst components: `platinum` (31,747 smells, E-grade), `cordell_connect` (1,260 bugs, E-grade), `abacus` (703 bugs, E-grade)
- Zero test coverage across ALL components
- **insurance_claims_aus**: No SonarQube configured on any component — escalation needed

## Jira project keys
- `IUA` — Insurance Underwriting Australia

## Instructions
- When asked about sprint health, velocity, or blockers → use `get_sprint_summary` or `get_sprint_issues`
- When asked about code quality, technical debt, or SonarQube → use `get_code_quality` or `get_worst_components`
- When asked to find specific issues → use `search_jira_issues` with appropriate JQL
- The proxy server must be running for Jira tools to work
- Code quality data is static (scraped); SonarQube data is as of May 8 2026
