const ExcelJS = require('exceljs');
const path = require('path');

const ratingColor = (grade) => {
  if (grade === 'A') return 'FF00AA44';
  if (grade === 'B') return 'FF93CC6B';
  if (grade === 'C') return 'FFFFA500';
  if (grade === 'D') return 'FFFF6600';
  if (grade === 'E') return 'FFD40000';
  return 'FFAAAAAA';
};

const statusColor = (val) => val === 'OK' ? 'FF00AA44' : val === 'ERROR' ? 'FFD40000' : 'FFAAAAAA';

// insurance_claims_aus — all 5 components have NO SonarQube configured
// SonarQube shows "Enable Tool" automation prompt on every component overview page
const data = [
  {
    name: 'commercial_estimator_au',
    space: 'ins_sumsure',
    description: 'Cordell Commercial Estimator — online commercial property rebuild cost calculator',
    sonarEnabled: false,
    qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A',
    vulnerabilities: 'N/A', vulnGrade: 'N/A',
    codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A',
    hotspots: 'N/A', hotspotGrade: 'N/A', analysisDate: 'Not configured',
    notes: 'SonarQube not enabled — "Enable Tool" prompt shown in Driveway',
  },
  {
    name: 'insurance-service-web',
    space: 'ins_sumsure',
    description: 'Insurance Attribute Service — returns insurance-specific property attributes',
    sonarEnabled: false,
    qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A',
    vulnerabilities: 'N/A', vulnGrade: 'N/A',
    codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A',
    hotspots: 'N/A', hotspotGrade: 'N/A', analysisDate: 'Not configured',
    notes: 'SonarQube not enabled — "Enable Tool" prompt shown in Driveway',
  },
  {
    name: 'sumsure-api',
    space: 'ins_sumsure',
    description: 'Sum Sure API',
    sonarEnabled: false,
    qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A',
    vulnerabilities: 'N/A', vulnGrade: 'N/A',
    codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A',
    hotspots: 'N/A', hotspotGrade: 'N/A', analysisDate: 'Not configured',
    notes: 'SonarQube not enabled — "Enable Tool" prompt shown in Driveway',
  },
  {
    name: 'sumsure-web',
    space: 'ins_sumsure',
    description: 'Cordell Sum Sure Web — rebuild estimate for AU/NZ properties',
    sonarEnabled: false,
    qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A',
    vulnerabilities: 'N/A', vulnGrade: 'N/A',
    codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A',
    hotspots: 'N/A', hotspotGrade: 'N/A', analysisDate: 'Not configured',
    notes: 'SonarQube not enabled — "Enable Tool" prompt shown in Driveway',
  },
  {
    name: 'zapadmin',
    space: 'ins_zapadmin',
    description: 'ZAPADMIN — costing engine configuration store for property rebuild-costs',
    sonarEnabled: false,
    qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A',
    vulnerabilities: 'N/A', vulnGrade: 'N/A',
    codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A',
    hotspots: 'N/A', hotspotGrade: 'N/A', analysisDate: 'Not configured',
    notes: 'SonarQube not enabled — "Enable Tool" prompt shown in Driveway',
  },
];

async function generate() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Driveway / SonarQube';
  wb.created = new Date();

  // ── Code Quality sheet ──────────────────────────────────────────────────────
  const ws = wb.addWorksheet('Code Quality', { views: [{ state: 'frozen', ySplit: 2 }] });

  ws.mergeCells('A1:N1');
  const title = ws.getCell('A1');
  title.value = 'insurance_claims_aus — Code Quality Report (SonarQube) — May 8, 2026';
  title.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  title.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(1).height = 30;

  const headers = [
    { header: 'Component',           width: 30 },
    { header: 'Space',               width: 20 },
    { header: 'Description',         width: 45 },
    { header: 'Quality Gate',        width: 14 },
    { header: 'Bugs',                width: 10 },
    { header: 'Bug Grade',           width: 12 },
    { header: 'Vulnerabilities',     width: 16 },
    { header: 'Vuln Grade',          width: 12 },
    { header: 'Code Smells',         width: 13 },
    { header: 'Coverage',            width: 11 },
    { header: 'Duplications',        width: 13 },
    { header: 'Hotspots Reviewed',   width: 18 },
    { header: 'Hotspot Grade',       width: 14 },
    { header: 'Last Analyzed',       width: 20 },
  ];

  const hRow = ws.getRow(2);
  headers.forEach((h, i) => {
    ws.getColumn(i + 1).width = h.width;
    const c = hRow.getCell(i + 1);
    c.value = h.header;
    c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    c.border = { top: { style: 'thin', color: { argb: 'FFFFFFFF' } }, bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } }, left: { style: 'thin', color: { argb: 'FFFFFFFF' } }, right: { style: 'thin', color: { argb: 'FFFFFFFF' } } };
  });
  hRow.height = 36;

  data.forEach((d, idx) => {
    const row = ws.addRow([
      d.name, d.space, d.description,
      d.qgStatus, d.bugs, d.bugsGrade,
      d.vulnerabilities, d.vulnGrade,
      d.codeSmells, d.coverage, d.duplications,
      d.hotspots, d.hotspotGrade, d.analysisDate,
    ]);
    row.height = 22;

    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = { top: { style: 'thin', color: { argb: 'FFBDD7EE' } }, bottom: { style: 'thin', color: { argb: 'FFBDD7EE' } }, left: { style: 'thin', color: { argb: 'FFBDD7EE' } }, right: { style: 'thin', color: { argb: 'FFBDD7EE' } } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } }; // yellow = not configured
      cell.font = { italic: true, color: { argb: 'FF7F7F7F' } };
    });

    // Component name — left-aligned, bold
    row.getCell(1).alignment = { horizontal: 'left', vertical: 'middle' };
    row.getCell(1).font = { bold: true, italic: false, color: { argb: 'FF000000' } };

    // Description — left-aligned
    row.getCell(3).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

    // Analysis date cell — show "Not configured" in orange
    row.getCell(14).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } };
    row.getCell(14).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  });

  // ── Notes sheet ─────────────────────────────────────────────────────────────
  const wsn = wb.addWorksheet('Notes');
  wsn.getColumn(1).width = 22;
  wsn.getColumn(2).width = 80;

  wsn.mergeCells('A1:B1');
  const ntitle = wsn.getCell('A1');
  ntitle.value = 'insurance_claims_aus — Findings & Actions Required';
  ntitle.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  ntitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC00000' } };
  ntitle.alignment = { horizontal: 'center', vertical: 'middle' };
  wsn.getRow(1).height = 28;

  const findings = [
    ['Finding', 'All 5 components (commercial_estimator_au, insurance-service-web, sumsure-api, sumsure-web, zapadmin) have NO SonarQube integration configured.'],
    ['Evidence', 'Each component\'s Driveway overview shows an "AUTOMATION > SonarQube" panel with "Enable Tool" button — confirming zero SonarQube coverage for this entire org.'],
    ['Impact', 'No code quality visibility: bugs, vulnerabilities, code smells, test coverage and duplication are all unknown and untracked.'],
    ['Risk', 'Production applications with no static analysis = undetected security vulnerabilities and quality debt.'],
    ['Action Required', 'Click "Enable Tool" in Driveway for each component, or run the enable-sonarqube-embedded accelerator to onboard all components at once.'],
    ['Priority', 'HIGH — These are production lifecycle components serving AU/NZ insurance consumers.'],
    ['Driveway Org URL', 'https://driveway.corelogic.com/catalog/default/group/insurance_claims_aus'],
  ];

  findings.forEach(([k, v], i) => {
    const r = wsn.addRow([k, v]);
    const bg = i % 2 === 0 ? 'FFFFF2CC' : 'FFFFFFFF';
    r.getCell(1).font = { bold: true };
    r.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    r.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    r.getCell(2).alignment = { wrapText: true, vertical: 'top' };
    r.height = 40;
    r.eachCell(c => {
      c.border = { top: { style: 'thin', color: { argb: 'FFBDD7EE' } }, bottom: { style: 'thin', color: { argb: 'FFBDD7EE' } }, left: { style: 'thin', color: { argb: 'FFBDD7EE' } }, right: { style: 'thin', color: { argb: 'FFBDD7EE' } } };
    });
  });

  // ── Summary sheet ────────────────────────────────────────────────────────────
  const ws2 = wb.addWorksheet('Summary');
  ws2.getColumn(1).width = 35;
  ws2.getColumn(2).width = 18;

  ws2.addRow(['Metric', 'Value']).eachCell(c => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
    c.alignment = { horizontal: 'center' };
  });

  const summaryRows = [
    ['Total Components',                5],
    ['Components with SonarQube',       0],
    ['Components WITHOUT SonarQube',    5],
    ['Quality Gate: ERROR',             'N/A'],
    ['Quality Gate: OK',                'N/A'],
    ['Total Bugs (known)',               'Unknown'],
    ['Total Vulnerabilities (known)',    'Unknown'],
    ['Total Code Smells (known)',        'Unknown'],
    ['Test Coverage',                   'Unknown'],
    ['SonarQube Onboarding Status',     '⚠ Not started'],
  ];

  summaryRows.forEach(([k, v], i) => {
    const r = ws2.addRow([k, v]);
    const bg = i % 2 === 0 ? 'FFFFF2CC' : 'FFFFFFFF';
    r.getCell(1).alignment = { horizontal: 'left' };
    r.getCell(2).alignment = { horizontal: 'center' };
    r.getCell(2).font = { bold: true };
    r.eachCell(c => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      c.border = { top: { style: 'thin', color: { argb: 'FFBDD7EE' } }, bottom: { style: 'thin', color: { argb: 'FFBDD7EE' } }, left: { style: 'thin', color: { argb: 'FFBDD7EE' } }, right: { style: 'thin', color: { argb: 'FFBDD7EE' } } };
    });
  });

  const outputPath = path.join('C:\\Work\\BMAD\\docs', 'insurance_claims_aus_code_quality.xlsx');
  await wb.xlsx.writeFile(outputPath);
  console.log('Excel saved to:', outputPath);
}

generate().catch(console.error);
