#!/usr/bin/env node
// SM Dashboard MCP Server
// Exposes Jira sprint data and SonarQube code quality as Copilot tools

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { z } = require('zod');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { HttpsProxyAgent } = require('https-proxy-agent');

// Load .env from docs folder if present
const envPath = path.join(__dirname, 'docs', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && !key.startsWith('#') && val.length) process.env[key.trim()] = val.join('=').trim();
  });
}

const DASHBOARD_BASE = `http://localhost:${process.env.PORT || 4000}`;
const EMAIL = process.env.JIRA_EMAIL || '';
const TOKEN = process.env.JIRA_API_TOKEN || '';
const CORP_PROXY = process.env.CORP_PROXY || 'http://127.0.0.1:9000';
const AUTH = Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64');
const proxyAgent = new HttpsProxyAgent(CORP_PROXY, { rejectUnauthorized: false });

// ── Helpers ──────────────────────────────────────────────
function jiraFetch(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'corelogic-asia.atlassian.net',
      path,
      method: 'GET',
      agent: proxyAgent,
      headers: {
        'Authorization': `Basic ${AUTH}`,
        'Accept': 'application/json'
      }
    };
    const req = https.request(options, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve({ raw: data }); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

function dashFetch(path) {
  return new Promise((resolve, reject) => {
    http.get(`${DASHBOARD_BASE}${path}`, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve({ raw: data }); }
      });
    }).on('error', reject);
  });
}

function txt(obj) {
  return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] };
}

// ── Static code quality data (scraped May 8 2026) ────────
const CODE_QUALITY = {
  insurance_uw_aus: {
    org: 'insurance_uw_aus',
    lastScraped: '2026-05-08',
    totalComponents: 17,
    withSonarQube: 13,
    noSonarQube: 4,
    noSonarComponents: ['connect-kafka-consumer-api', 'kafka-projects-api', 'platinum_admin', 'projects_api'],
    qualityGates: { passing: 5, failing: 8 },
    totals: { bugs: 3077, vulnerabilities: 20, codeSmells: 55657 },
    components: [
      { name: 'abacus',                    space: 'con_reno_calculator',   qualityGate: 'ERROR', bugs: 703,  bugGrade: 'E', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 7991,  coverage: '0.0%', duplications: '7.3%',  hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-02-05' },
      { name: 'connect-kafka-consumer-api', space: 'con_construction_api',  qualityGate: 'N/A',  bugs: null, bugGrade: null,vulnerabilities: null,vulnGrade: null,codeSmells: null,  coverage: null,   duplications: null,    hotspots: null,   hotspotGrade: null,lastAnalyzed: null, note: 'No SonarQube' },
      { name: 'construction-projects-api', space: 'con_construction_api',  qualityGate: 'OK',   bugs: 0,    bugGrade: 'A', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 77,    coverage: '0.0%', duplications: '1.8%',  hotspots: null,   hotspotGrade: 'A', lastAnalyzed: '2026-05-07' },
      { name: 'cordell_connect',           space: 'con_cordell_connect',   qualityGate: 'ERROR', bugs: 1260, bugGrade: 'E', vulnerabilities: 4,  vulnGrade: 'E', codeSmells: 11322, coverage: '0.0%', duplications: '9.8%',  hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-05-07' },
      { name: 'cordell_connect_admin',     space: 'con_cordell_connect',   qualityGate: 'ERROR', bugs: 107,  bugGrade: 'E', vulnerabilities: 5,  vulnGrade: 'E', codeSmells: 479,   coverage: '0.0%', duplications: '1.1%',  hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-05-01' },
      { name: 'cordell-housing-connect',   space: 'con_construction_api',  qualityGate: 'OK',   bugs: 37,   bugGrade: 'C', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 1177,  coverage: '0.0%', duplications: '4.4%',  hotspots: null,   hotspotGrade: 'A', lastAnalyzed: '2026-05-07' },
      { name: 'cordell-housing-connect-api',space:'con_construction_api',  qualityGate: 'OK',   bugs: 0,    bugGrade: 'A', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 233,   coverage: '0.0%', duplications: '1.1%',  hotspots: null,   hotspotGrade: 'A', lastAnalyzed: '2026-05-07' },
      { name: 'cordell-projects-api',      space: 'con_construction_api',  qualityGate: 'OK',   bugs: 0,    bugGrade: 'A', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 7,     coverage: '0.0%', duplications: '1.1%',  hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-05-07' },
      { name: 'cordell-projects-ui',       space: 'con_construction_api',  qualityGate: 'ERROR', bugs: 0,   bugGrade: 'A', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 100,   coverage: '0.0%', duplications: '4.8%',  hotspots: null,   hotspotGrade: 'A', lastAnalyzed: '2026-05-07' },
      { name: 'kafka-projects-api',        space: 'con_construction_api',  qualityGate: 'N/A',  bugs: null, bugGrade: null,vulnerabilities: null,vulnGrade: null,codeSmells: null,  coverage: null,   duplications: null,    hotspots: null,   hotspotGrade: null,lastAnalyzed: null, note: 'No SonarQube' },
      { name: 'platinum',                  space: 'con_estimating',        qualityGate: 'ERROR', bugs: 937,  bugGrade: 'E', vulnerabilities: 5,  vulnGrade: 'E', codeSmells: 31747, coverage: '0.0%', duplications: '16.7%', hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-05-01' },
      { name: 'platinum_admin',            space: 'con_estimating',        qualityGate: 'N/A',  bugs: null, bugGrade: null,vulnerabilities: null,vulnGrade: null,codeSmells: null,  coverage: null,   duplications: null,    hotspots: null,   hotspotGrade: null,lastAnalyzed: null, note: 'No SonarQube' },
      { name: 'projects_api',              space: 'con_construction_api',  qualityGate: 'N/A',  bugs: null, bugGrade: null,vulnerabilities: null,vulnGrade: null,codeSmells: null,  coverage: null,   duplications: null,    hotspots: null,   hotspotGrade: null,lastAnalyzed: null, note: 'No SonarQube' },
      { name: 'renocalc_premium_au',       space: 'con_reno_calculator',   qualityGate: 'ERROR', bugs: 10,   bugGrade: 'D', vulnerabilities: 2,  vulnGrade: 'D', codeSmells: 1141,  coverage: '0.0%', duplications: '21.5%', hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-02-10' },
      { name: 'renocalc_premium_nz',       space: 'con_reno_calculator',   qualityGate: 'ERROR', bugs: 10,   bugGrade: 'D', vulnerabilities: 2,  vulnGrade: 'D', codeSmells: 1141,  coverage: '0.0%', duplications: '21.5%', hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-02-10' },
      { name: 'renocalc_standard',         space: 'con_reno_calculator',   qualityGate: 'ERROR', bugs: 12,   bugGrade: 'D', vulnerabilities: 2,  vulnGrade: 'D', codeSmells: 1507,  coverage: '0.0%', duplications: '21.6%', hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-02-10' },
      { name: 'stellar',                   space: 'con_construction_api',  qualityGate: 'OK',   bugs: 11,   bugGrade: 'C', vulnerabilities: 0,  vulnGrade: 'A', codeSmells: 735,   coverage: '0.0%', duplications: '1.4%',  hotspots: '0.0%', hotspotGrade: 'E', lastAnalyzed: '2026-05-07' },
    ]
  },
  insurance_claims_aus: {
    org: 'insurance_claims_aus',
    lastScraped: '2026-05-08',
    totalComponents: 5,
    withSonarQube: 0,
    noSonarQube: 5,
    actionRequired: 'Enable SonarQube for all components via Driveway > AUTOMATION > Enable Tool',
    qualityGates: { passing: 0, failing: 0 },
    totals: { bugs: 0, vulnerabilities: 0, codeSmells: 0 },
    components: [
      { name: 'commercial_estimator_au', space: 'ins_sumsure',  qualityGate: 'N/A', note: 'No SonarQube configured' },
      { name: 'insurance-service-web',   space: 'ins_sumsure',  qualityGate: 'N/A', note: 'No SonarQube configured' },
      { name: 'sumsure-api',             space: 'ins_sumsure',  qualityGate: 'N/A', note: 'No SonarQube configured' },
      { name: 'sumsure-web',             space: 'ins_sumsure',  qualityGate: 'N/A', note: 'No SonarQube configured' },
      { name: 'zapadmin',                space: 'ins_zapadmin', qualityGate: 'N/A', note: 'No SonarQube configured' },
    ]
  }
};

// ── MCP Server ───────────────────────────────────────────
const server = new McpServer({ name: 'sm-dashboard', version: '1.0.0' });

// TOOL 1: Get active sprint
server.tool(
  'get_active_sprint',
  'Returns the current active Jira sprint for the SM Dashboard board',
  {},
  async () => {
    try {
      const boards = await jiraFetch('/rest/agile/1.0/board?projectKeyOrId=IUA&type=scrum');
      if (!boards.values || boards.values.length === 0) return txt({ error: 'No boards found' });
      const boardId = boards.values[0].id;
      const sprints = await jiraFetch(`/rest/agile/1.0/board/${boardId}/sprint?state=active`);
      return txt(sprints);
    } catch (e) {
      return txt({ error: e.message });
    }
  }
);

// TOOL 2: Get sprint issues
server.tool(
  'get_sprint_issues',
  'Returns all Jira issues for a given sprint ID. Use sprintId="active" to auto-detect the current sprint.',
  { sprintId: z.string().describe('Numeric sprint ID, or "active" to auto-resolve') },
  async ({ sprintId }) => {
    try {
      let sid = sprintId;
      if (sprintId === 'active') {
        const boards = await jiraFetch('/rest/agile/1.0/board?projectKeyOrId=IUA&type=scrum');
        if (!boards.values || boards.values.length === 0) return txt({ error: 'No boards found' });
        const boardId = boards.values[0].id;
        const sprints = await jiraFetch(`/rest/agile/1.0/board/${boardId}/sprint?state=active`);
        if (!sprints.values || sprints.values.length === 0) return txt({ error: 'No active sprint found' });
        sid = sprints.values[0].id;
      }
      const issues = await jiraFetch(`/rest/agile/1.0/sprint/${sid}/issue?maxResults=100&fields=summary,status,assignee,priority,story_points,customfield_10016`);
      const simplified = (issues.issues || []).map(i => ({
        key: i.key,
        summary: i.fields.summary,
        status: i.fields.status?.name,
        assignee: i.fields.assignee?.displayName || 'Unassigned',
        priority: i.fields.priority?.name,
        storyPoints: i.fields.customfield_10016
      }));
      return txt({ sprintId: sid, total: simplified.length, issues: simplified });
    } catch (e) {
      return txt({ error: e.message });
    }
  }
);

// TOOL 3: Get sprint velocity summary
server.tool(
  'get_sprint_summary',
  'Returns a summary of a sprint including story point completion, status breakdown, and team workload',
  { sprintId: z.string().describe('Numeric sprint ID or "active"') },
  async ({ sprintId }) => {
    try {
      let sid = sprintId;
      if (sprintId === 'active') {
        const boards = await jiraFetch('/rest/agile/1.0/board?projectKeyOrId=IUA&type=scrum');
        const boardId = boards.values[0].id;
        const sprints = await jiraFetch(`/rest/agile/1.0/board/${boardId}/sprint?state=active`);
        sid = sprints.values[0].id;
      }
      const [sprintInfo, issueData] = await Promise.all([
        jiraFetch(`/rest/agile/1.0/sprint/${sid}`),
        jiraFetch(`/rest/agile/1.0/sprint/${sid}/issue?maxResults=200&fields=summary,status,assignee,customfield_10016`)
      ]);
      const issues = issueData.issues || [];
      const statusCount = {};
      const assigneePoints = {};
      let totalPoints = 0, completedPoints = 0;

      issues.forEach(i => {
        const status = i.fields.status?.name || 'Unknown';
        const assignee = i.fields.assignee?.displayName || 'Unassigned';
        const pts = i.fields.customfield_10016 || 0;
        statusCount[status] = (statusCount[status] || 0) + 1;
        assigneePoints[assignee] = (assigneePoints[assignee] || 0) + pts;
        totalPoints += pts;
        if (['Done', 'Closed', 'Resolved'].includes(status)) completedPoints += pts;
      });

      return txt({
        sprint: { id: sid, name: sprintInfo.name, state: sprintInfo.state, startDate: sprintInfo.startDate, endDate: sprintInfo.endDate },
        totalIssues: issues.length,
        statusBreakdown: statusCount,
        storyPoints: { total: totalPoints, completed: completedPoints, remaining: totalPoints - completedPoints },
        teamWorkload: assigneePoints
      });
    } catch (e) {
      return txt({ error: e.message });
    }
  }
);

// TOOL 4: Get code quality for an org
server.tool(
  'get_code_quality',
  'Returns SonarQube code quality data for insurance engineering orgs (scraped from Driveway May 8 2026)',
  {
    org: z.enum(['insurance_uw_aus', 'insurance_claims_aus', 'all']).describe('Organisation to query, or "all" for both').default('all'),
    filter: z.enum(['all', 'failing', 'passing', 'no_sonar']).describe('Filter components by quality gate status').default('all')
  },
  async ({ org, filter }) => {
    const orgs = org === 'all' ? ['insurance_uw_aus', 'insurance_claims_aus'] : [org];
    const result = {};
    for (const o of orgs) {
      const d = { ...CODE_QUALITY[o] };
      if (filter !== 'all') {
        d.components = d.components.filter(c => {
          if (filter === 'failing')  return c.qualityGate === 'ERROR';
          if (filter === 'passing')  return c.qualityGate === 'OK';
          if (filter === 'no_sonar') return c.qualityGate === 'N/A';
          return true;
        });
      }
      result[o] = d;
    }
    return txt(result);
  }
);

// TOOL 5: Get worst components by metric
server.tool(
  'get_worst_components',
  'Returns the top N worst components ranked by a specific code quality metric',
  {
    metric: z.enum(['bugs', 'vulnerabilities', 'codeSmells']).describe('Metric to rank by'),
    topN: z.number().min(1).max(17).describe('How many results to return').default(5)
  },
  async ({ metric, topN }) => {
    const all = [...CODE_QUALITY.insurance_uw_aus.components, ...CODE_QUALITY.insurance_claims_aus.components]
      .filter(c => c[metric] != null && typeof c[metric] === 'number')
      .sort((a, b) => b[metric] - a[metric])
      .slice(0, topN)
      .map(c => ({ name: c.name, space: c.space, [metric]: c[metric], qualityGate: c.qualityGate }));
    return txt({ metric, topN, results: all });
  }
);

// TOOL 6: Search Jira issues by JQL
server.tool(
  'search_jira_issues',
  'Run a JQL query against Jira and return matching issues',
  { jql: z.string().describe('JQL query string, e.g. "project = IUA AND status = \'In Progress\'"') },
  async ({ jql }) => {
    try {
      const encoded = encodeURIComponent(jql);
      const data = await jiraFetch(`/rest/api/3/search?jql=${encoded}&maxResults=50&fields=summary,status,assignee,priority,customfield_10016`);
      const issues = (data.issues || []).map(i => ({
        key: i.key,
        summary: i.fields.summary,
        status: i.fields.status?.name,
        assignee: i.fields.assignee?.displayName || 'Unassigned',
        priority: i.fields.priority?.name,
        storyPoints: i.fields.customfield_10016
      }));
      return txt({ total: data.total, returned: issues.length, issues });
    } catch (e) {
      return txt({ error: e.message });
    }
  }
);

// ── Start ─────────────────────────────────────────────────
const transport = new StdioServerTransport();
server.connect(transport).then(() => {
  // MCP server runs silently on stdio — no console output allowed after connect
});
