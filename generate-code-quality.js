const ExcelJS = require('exceljs');
const path = require('path');

const ratingLabel = (val) => {
  const r = parseFloat(val);
  if (r === 1) return 'A';
  if (r === 2) return 'B';
  if (r === 3) return 'C';
  if (r === 4) return 'D';
  if (r === 5) return 'E';
  return 'N/A';
};

const ratingColor = (val) => {
  const r = parseFloat(val);
  if (r === 1) return 'FF00AA44'; // green
  if (r === 2) return 'FF93CC6B'; // light green
  if (r === 3) return 'FFFFA500'; // orange
  if (r === 4) return 'FFFF6600'; // dark orange
  if (r === 5) return 'FFD40000'; // red
  return 'FFAAAAAA';
};

const statusColor = (val) => {
  return val === 'OK' ? 'FF00AA44' : 'FFD40000';
};

const data = {
  abacus: { space: 'con_reno_calculator', analysisDate: '2026-02-05', qgStatus: 'ERROR', bugs: 703, bugsGrade: 'E', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 7991, coverage: '0.0%', duplications: '7.3%', hotspots: '0.0%', hotspotGrade: 'E' },
  'connect-kafka-consumer-api': { space: 'con_construction_api', analysisDate: 'N/A', qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A', vulnerabilities: 'N/A', vulnGrade: 'N/A', codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A', hotspots: 'N/A', hotspotGrade: 'N/A', noSonar: true },
  'construction-projects-api': { space: 'con_construction_api', analysisDate: '2026-05-07', qgStatus: 'OK', bugs: 0, bugsGrade: 'A', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 77, coverage: '0.0%', duplications: '1.8%', hotspots: 'N/A', hotspotGrade: 'A' },
  cordell_connect: { space: 'con_cordell_connect', analysisDate: '2026-05-07', qgStatus: 'ERROR', bugs: 1260, bugsGrade: 'E', vulnerabilities: 4, vulnGrade: 'E', codeSmells: 11322, coverage: '0.0%', duplications: '9.8%', hotspots: '0.0%', hotspotGrade: 'E' },
  cordell_connect_admin: { space: 'con_cordell_connect', analysisDate: '2026-05-01', qgStatus: 'ERROR', bugs: 107, bugsGrade: 'E', vulnerabilities: 5, vulnGrade: 'E', codeSmells: 479, coverage: '0.0%', duplications: '1.1%', hotspots: '0.0%', hotspotGrade: 'E' },
  'cordell-housing-connect': { space: 'con_construction_api', analysisDate: '2026-05-07', qgStatus: 'OK', bugs: 37, bugsGrade: 'C', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 1177, coverage: '0.0%', duplications: '4.4%', hotspots: 'N/A', hotspotGrade: 'A' },
  'cordell-housing-connect-api': { space: 'con_construction_api', analysisDate: '2026-05-07', qgStatus: 'OK', bugs: 0, bugsGrade: 'A', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 233, coverage: '0.0%', duplications: '1.1%', hotspots: 'N/A', hotspotGrade: 'A' },
  'cordell-projects-api': { space: 'con_construction_api', analysisDate: '2026-05-07', qgStatus: 'OK', bugs: 0, bugsGrade: 'A', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 7, coverage: '0.0%', duplications: '1.1%', hotspots: '0.0%', hotspotGrade: 'E' },
  'cordell-projects-ui': { space: 'con_construction_api', analysisDate: '2026-05-07', qgStatus: 'ERROR', bugs: 0, bugsGrade: 'A', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 100, coverage: '0.0%', duplications: '4.8%', hotspots: 'N/A', hotspotGrade: 'A' },
  'kafka-projects-api': { space: 'con_construction_api', analysisDate: 'N/A', qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A', vulnerabilities: 'N/A', vulnGrade: 'N/A', codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A', hotspots: 'N/A', hotspotGrade: 'N/A', noSonar: true },
  platinum: { space: 'con_estimating', analysisDate: '2026-05-01', qgStatus: 'ERROR', bugs: 937, bugsGrade: 'E', vulnerabilities: 5, vulnGrade: 'E', codeSmells: 31747, coverage: '0.0%', duplications: '16.7%', hotspots: '0.0%', hotspotGrade: 'E' },
  platinum_admin: { space: 'con_estimating', analysisDate: 'N/A', qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A', vulnerabilities: 'N/A', vulnGrade: 'N/A', codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A', hotspots: 'N/A', hotspotGrade: 'N/A', noSonar: true },
  projects_api: { space: 'con_construction_api', analysisDate: 'N/A', qgStatus: 'N/A', bugs: 'N/A', bugsGrade: 'N/A', vulnerabilities: 'N/A', vulnGrade: 'N/A', codeSmells: 'N/A', coverage: 'N/A', duplications: 'N/A', hotspots: 'N/A', hotspotGrade: 'N/A', noSonar: true },
  renocalc_premium_au: { space: 'con_reno_calculator', analysisDate: '2026-02-10', qgStatus: 'ERROR', bugs: 10, bugsGrade: 'D', vulnerabilities: 2, vulnGrade: 'D', codeSmells: 1141, coverage: '0.0%', duplications: '21.5%', hotspots: '0.0%', hotspotGrade: 'E' },
  renocalc_premium_nz: { space: 'con_reno_calculator', analysisDate: '2026-02-10', qgStatus: 'ERROR', bugs: 10, bugsGrade: 'D', vulnerabilities: 2, vulnGrade: 'D', codeSmells: 1141, coverage: '0.0%', duplications: '21.5%', hotspots: '0.0%', hotspotGrade: 'E' },
  renocalc_standard: { space: 'con_reno_calculator', analysisDate: '2026-02-10', qgStatus: 'ERROR', bugs: 12, bugsGrade: 'D', vulnerabilities: 2, vulnGrade: 'D', codeSmells: 1507, coverage: '0.0%', duplications: '21.6%', hotspots: '0.0%', hotspotGrade: 'E' },
  stellar: { space: 'con_construction_api', analysisDate: '2026-05-07', qgStatus: 'OK', bugs: 11, bugsGrade: 'C', vulnerabilities: 0, vulnGrade: 'A', codeSmells: 735, coverage: '0.0%', duplications: '1.4%', hotspots: '0.0%', hotspotGrade: 'E' },
};

async function generate() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Driveway / SonarQube';
  wb.created = new Date();

  const ws = wb.addWorksheet('Code Quality', {
    views: [{ state: 'frozen', ySplit: 2 }]
  });

  // Title row
  ws.mergeCells('A1:M1');
  const titleCell = ws.getCell('A1');
  titleCell.value = 'insurance_uw_aus — Code Quality Report (SonarQube) — May 8, 2026';
  titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(1).height = 30;

  // Header row
  const headers = [
    { header: 'Component', width: 30 },
    { header: 'Space', width: 28 },
    { header: 'Quality Gate', width: 14 },
    { header: 'Bugs', width: 10 },
    { header: 'Bug Grade', width: 12 },
    { header: 'Vulnerabilities', width: 16 },
    { header: 'Vuln Grade', width: 12 },
    { header: 'Code Smells', width: 13 },
    { header: 'Coverage', width: 11 },
    { header: 'Duplications', width: 13 },
    { header: 'Hotspots Reviewed', width: 18 },
    { header: 'Hotspot Grade', width: 14 },
    { header: 'Last Analyzed', width: 15 },
  ];

  const headerRow = ws.getRow(2);
  headers.forEach((h, i) => {
    const col = i + 1;
    ws.getColumn(col).width = h.width;
    const cell = headerRow.getCell(col);
    cell.value = h.header;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFFFFFFF' } },
      bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } },
      left: { style: 'thin', color: { argb: 'FFFFFFFF' } },
      right: { style: 'thin', color: { argb: 'FFFFFFFF' } },
    };
  });
  headerRow.height = 36;

  // Data rows
  const entries = Object.entries(data);
  entries.forEach(([name, d], idx) => {
    const row = ws.addRow([
      name,
      d.space,
      d.qgStatus,
      d.bugs,
      d.bugsGrade,
      d.vulnerabilities,
      d.vulnGrade,
      d.codeSmells,
      d.coverage,
      d.duplications,
      d.hotspots,
      d.hotspotGrade,
      d.analysisDate,
    ]);
    row.height = 22;

    const bg = idx % 2 === 0 ? 'FFDCE6F1' : 'FFFFFFFF';

    row.eachCell({ includeEmpty: true }, (cell, colNum) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFBDD7EE' } },
        bottom: { style: 'thin', color: { argb: 'FFBDD7EE' } },
        left: { style: 'thin', color: { argb: 'FFBDD7EE' } },
        right: { style: 'thin', color: { argb: 'FFBDD7EE' } },
      };
      if (!d.noSonar) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      } else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
        cell.font = { italic: true, color: { argb: 'FF888888' } };
      }
    });

    // Component name - left align, bold
    const nameCell = row.getCell(1);
    nameCell.alignment = { horizontal: 'left', vertical: 'middle' };
    nameCell.font = { bold: true };
    if (d.noSonar) nameCell.font = { bold: false, italic: true, color: { argb: 'FF888888' } };

    if (!d.noSonar) {
      // Quality Gate
      const qgCell = row.getCell(3);
      qgCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: statusColor(d.qgStatus) } };
      qgCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };

      // Bug Grade
      const bgCell = row.getCell(5);
      bgCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ratingColor(d.bugsGrade === 'A' ? 1 : d.bugsGrade === 'B' ? 2 : d.bugsGrade === 'C' ? 3 : d.bugsGrade === 'D' ? 4 : 5) } };
      bgCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };

      // Vuln Grade
      const vgCell = row.getCell(7);
      vgCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ratingColor(d.vulnGrade === 'A' ? 1 : d.vulnGrade === 'B' ? 2 : d.vulnGrade === 'C' ? 3 : d.vulnGrade === 'D' ? 4 : 5) } };
      vgCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };

      // Hotspot Grade
      if (d.hotspotGrade !== 'N/A') {
        const hgCell = row.getCell(12);
        hgCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ratingColor(d.hotspotGrade === 'A' ? 1 : d.hotspotGrade === 'B' ? 2 : d.hotspotGrade === 'C' ? 3 : d.hotspotGrade === 'D' ? 4 : 5) } };
        hgCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      }
    }
  });

  // Summary sheet
  const ws2 = wb.addWorksheet('Summary');
  ws2.getColumn(1).width = 30;
  ws2.getColumn(2).width = 16;

  ws2.addRow(['Metric', 'Value']).eachCell(c => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
    c.alignment = { horizontal: 'center' };
  });

  const withSonar = entries.filter(([, d]) => !d.noSonar);
  const totalBugs = withSonar.reduce((s, [, d]) => s + (typeof d.bugs === 'number' ? d.bugs : 0), 0);
  const totalVulns = withSonar.reduce((s, [, d]) => s + (typeof d.vulnerabilities === 'number' ? d.vulnerabilities : 0), 0);
  const totalSmells = withSonar.reduce((s, [, d]) => s + (typeof d.codeSmells === 'number' ? d.codeSmells : 0), 0);
  const failingGate = withSonar.filter(([, d]) => d.qgStatus === 'ERROR').length;
  const noSonarCount = entries.filter(([, d]) => d.noSonar).length;

  const summaryRows = [
    ['Total Components', entries.length],
    ['Components with SonarQube', withSonar.length],
    ['Components without SonarQube', noSonarCount],
    ['Quality Gate: ERROR', failingGate],
    ['Quality Gate: OK', withSonar.length - failingGate],
    ['Total Bugs', totalBugs],
    ['Total Vulnerabilities', totalVulns],
    ['Total Code Smells', totalSmells],
    ['Components with 0% Coverage', withSonar.length],
  ];

  summaryRows.forEach(([k, v], i) => {
    const r = ws2.addRow([k, v]);
    r.getCell(1).alignment = { horizontal: 'left' };
    r.getCell(2).alignment = { horizontal: 'center' };
    r.getCell(2).font = { bold: true };
    const bg = i % 2 === 0 ? 'FFDCE6F1' : 'FFFFFFFF';
    r.eachCell(c => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      c.border = { top: { style: 'thin', color: { argb: 'FFBDD7EE' } }, bottom: { style: 'thin', color: { argb: 'FFBDD7EE' } }, left: { style: 'thin', color: { argb: 'FFBDD7EE' } }, right: { style: 'thin', color: { argb: 'FFBDD7EE' } } };
    });
  });

  const outputPath = path.join('C:\\Work\\BMAD\\docs', 'insurance_uw_aus_code_quality.xlsx');
  await wb.xlsx.writeFile(outputPath);
  console.log('Excel saved to:', outputPath);
}

generate().catch(console.error);
