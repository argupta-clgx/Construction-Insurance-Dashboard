// Disable TLS verification for corporate SSL inspection proxy
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { HttpsProxyAgent } = require('https-proxy-agent');

// Load .env if present
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && !key.startsWith('#') && val.length) process.env[key.trim()] = val.join('=').trim();
  });
}

// Route through the corporate system proxy (with SSL inspection bypass)
const CORP_PROXY = process.env.CORP_PROXY || 'http://127.0.0.1:9000';
const proxyAgent = new HttpsProxyAgent(CORP_PROXY, { rejectUnauthorized: false });

const CONFIG = {
  jiraBaseUrl: process.env.JIRA_BASE_URL || 'https://corelogic-asia.atlassian.net',
  email: process.env.JIRA_EMAIL || '',
  token: process.env.JIRA_API_TOKEN || '',
  port: parseInt(process.env.PORT || '4000', 10)
};

const AUTH = Buffer.from(`${CONFIG.email}:${CONFIG.token}`).toString('base64');

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript',
  '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.ico': 'image/x-icon'
};

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, 'http://localhost');
  const pathname = reqUrl.pathname;

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  // Jira API proxy: /jira/* -> Jira base URL
  if (pathname.startsWith('/jira/')) {
    const jiraPath = pathname.replace('/jira', '');
    const jiraUrl = new URL(CONFIG.jiraBaseUrl + jiraPath + (req.url.includes('?') ? '?' + req.url.split('?')[1] : ''));

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const options = {
        hostname: jiraUrl.hostname,
        path: jiraUrl.pathname + jiraUrl.search,
        method: req.method,
        agent: proxyAgent,
        headers: {
          'Authorization': `Basic ${AUTH}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      };
      if (body) options.headers['Content-Length'] = Buffer.byteLength(body);

      const proxyReq = https.request(options, proxyRes => {
        let data = '';
        proxyRes.on('data', chunk => data += chunk);
        proxyRes.on('end', () => {
          res.writeHead(proxyRes.statusCode, { ...corsHeaders(), 'Content-Type': 'application/json' });
          res.end(data);
        });
      });

      proxyReq.on('error', err => {
        res.writeHead(502, corsHeaders());
        res.end(JSON.stringify({ error: err.message }));
      });

      if (body) proxyReq.write(body);
      proxyReq.end();
    });
    return;
  }

  // Static file server for the docs folder
  let filePath = path.join(__dirname, pathname === '/' ? '/jira-dashboard.html' : pathname);
  const ext = path.extname(filePath);
  if (!ext) filePath += '.html';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'text/plain' });
    res.end(data);
  });
});

server.listen(CONFIG.port, () => {
  console.log(`\n  ✅ Jira Dashboard running at http://localhost:${CONFIG.port}`);
  console.log(`  📡 Proxying Jira API via /jira/*\n`);
});
