/**
 * MEDINEXUS — REUSABLE DOWNLOAD UTILITY
 * js/download.js
 *
 * Generates professional demo PDF reports entirely in the browser
 * using raw PDF syntax (no external libraries required).
 *
 * Usage:
 *   import { downloadLabReport, downloadPrescription, downloadTimelineSummary } from '../download.js';
 *   downloadLabReport(labReportObject);
 *   downloadPrescription(prescriptionObject);
 *   downloadTimelineSummary(timelineDataArray);
 *
 * All generated files carry a prominent DEMO DATA disclaimer.
 * No real patient data or medical records are represented.
 */

// ============================================================
// PATIENT META (mirrors mock-data.js PATIENT_DATA)
// ============================================================
const DEMO_PATIENT = {
  id:     'MN-10284',
  name:   'Alex Johnson',
  age:    24,
  gender: 'Male',
  blood:  'O+',
  phone:  '+1 (555) 234-8901',
  insurer:'Medinexus Shield Health (Gold Tier)',
  policy: 'MSH-884920-A',
};

// ============================================================
// CORE: TRIGGER A BROWSER DOWNLOAD FROM A BLOB
// ============================================================
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  // Revoke after a short delay so the browser has time to start the download
  setTimeout(() => {
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }, 2000);
}

// ============================================================
// CORE: BUILD A MINIMAL VALID PDF (pure JS, no deps)
// ============================================================
// We build a text-based PDF manually. This produces a real,
// browser-openable .pdf file with formatted content.
// ============================================================
function buildPdf(lines) {
  // lines: Array of { text, x, y, size, bold, color }
  // Page size: A4 = 595 x 842 pt
  const objects = [];
  let objNum = 0;

  function nextObj() { return ++objNum; }

  // Object 1: Catalog
  objects.push({ id: nextObj(), content: '<<\n/Type /Catalog\n/Pages 2 0 R\n>>' });

  // Object 2: Pages
  objects.push({ id: nextObj(), content: '<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>' });

  // Build stream content
  let stream = '';
  for (const ln of lines) {
    if (ln.type === 'line') {
      const [r, g, b] = ln.color || [0, 0, 0];
      stream += `${(r/255).toFixed(3)} ${(g/255).toFixed(3)} ${(b/255).toFixed(3)} RG\n`;
      stream += `${(r/255).toFixed(3)} ${(g/255).toFixed(3)} ${(b/255).toFixed(3)} rg\n`;
      stream += `${ln.lineWidth || 0.5} w\n`;
      stream += `${ln.x1} ${ln.y1} m ${ln.x2} ${ln.y2} l S\n`;
      continue;
    }
    if (ln.type === 'rect') {
      const [r, g, b] = ln.fill || [0, 0, 0];
      stream += `${(r/255).toFixed(3)} ${(g/255).toFixed(3)} ${(b/255).toFixed(3)} rg\n`;
      stream += `${ln.x} ${ln.y} ${ln.w} ${ln.h} re f\n`;
      continue;
    }
    const font = ln.bold ? 'F2' : 'F1';
    const size = ln.size || 10;
    const [r, g, b] = ln.color || [0, 0, 0];
    stream += `BT\n`;
    stream += `/${font} ${size} Tf\n`;
    stream += `${(r/255).toFixed(3)} ${(g/255).toFixed(3)} ${(b/255).toFixed(3)} rg\n`;
    stream += `${ln.x} ${ln.y} Td\n`;
    // Escape special PDF string chars
    const safe = String(ln.text || '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    stream += `(${safe}) Tj\n`;
    stream += `ET\n`;
  }

  const streamBytes = new TextEncoder().encode(stream);

  // Object 3: Page
  objects.push({ id: nextObj(), content: `<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 595 842]\n/Contents 4 0 R\n/Resources <<\n  /Font <<\n    /F1 <<\n      /Type /Font\n      /Subtype /Type1\n      /BaseFont /Helvetica\n    >>\n    /F2 <<\n      /Type /Font\n      /Subtype /Type1\n      /BaseFont /Helvetica-Bold\n    >>\n  >>\n>>\n>>` });

  // Object 4: Content stream
  objects.push({ id: nextObj(), stream: streamBytes });

  // Build xref table
  const header = `%PDF-1.4\n`;
  let body = header;
  const offsets = [];

  for (const obj of objects) {
    offsets.push(body.length);
    if (obj.stream) {
      body += `${obj.id} 0 obj\n<<\n/Length ${obj.stream.length}\n>>\nstream\n`;
      body += stream; // text stream
      body += `\nendstream\nendobj\n`;
    } else {
      body += `${obj.id} 0 obj\n${obj.content}\nendobj\n`;
    }
  }

  const xrefOffset = body.length;
  body += `xref\n0 ${objects.length + 1}\n`;
  body += `0000000000 65535 f \n`;
  for (const off of offsets) {
    body += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer\n<<\n/Size ${objects.length + 1}\n/Root 1 0 R\n>>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([body], { type: 'application/pdf' });
}

// ============================================================
// LAYOUT HELPERS
// PDF coordinate system: origin = bottom-left
// A4 = 595 × 842 pt. We work top-down by subtracting from 842.
// ============================================================
const PAGE_W    = 595;
const PAGE_H    = 842;
const MARGIN    = 48;
const CONTENT_W = PAGE_W - MARGIN * 2;

// Convert "top-down Y" to "PDF bottom-up Y"
const Y = (topY) => PAGE_H - topY;

// Status badge color
function statusColor(status) {
  if (!status) return [100, 116, 139];
  const s = status.toLowerCase();
  if (s.includes('normal'))    return [34, 197, 94];
  if (s.includes('review'))    return [234, 179, 8];
  if (s.includes('pending'))   return [99, 102, 241];
  if (s.includes('active'))    return [34, 197, 94];
  if (s.includes('refill'))    return [234, 179, 8];
  if (s.includes('completed')) return [148, 163, 184];
  return [100, 116, 139];
}

// ============================================================
// HEADER BLOCK — shared by all PDF types
// ============================================================
function pdfHeader(lines, topY, docType, docTitle, docDate) {
  // Dark header bar
  lines.push({ type: 'rect', x: 0, y: Y(topY) - 60, w: PAGE_W, h: 60,
    fill: [3, 9, 20] });

  // Brand title (white)
  lines.push({ text: 'MEDINEXUS', x: MARGIN, y: Y(topY + 18),
    size: 14, bold: true, color: [255, 255, 255] });
  lines.push({ text: 'Smart Doctor Connect', x: MARGIN, y: Y(topY + 34),
    size: 7, color: [156, 163, 175] });

  // Doc type label (right)
  lines.push({ text: docType, x: PAGE_W - MARGIN - 120, y: Y(topY + 18),
    size: 9, bold: true, color: [0, 217, 255] });
  lines.push({ text: docDate, x: PAGE_W - MARGIN - 120, y: Y(topY + 34),
    size: 7, color: [156, 163, 175] });

  // Cyan accent line under header
  lines.push({ type: 'rect', x: 0, y: Y(topY + 60), w: PAGE_W, h: 2,
    fill: [0, 217, 255] });

  // Doc title below accent
  lines.push({ text: docTitle, x: MARGIN, y: Y(topY + 80),
    size: 16, bold: true, color: [15, 23, 42] });

  return topY + 92;
}

// ============================================================
// PATIENT INFO BLOCK
// ============================================================
function pdfPatientBlock(lines, topY) {
  // Light background
  lines.push({ type: 'rect', x: MARGIN, y: Y(topY) - 52, w: CONTENT_W, h: 52,
    fill: [241, 245, 249] });

  const col2 = MARGIN + CONTENT_W / 2;
  lines.push({ text: 'PATIENT INFORMATION', x: MARGIN + 10, y: Y(topY + 12),
    size: 7, bold: true, color: [100, 116, 139] });

  lines.push({ text: `Name: ${DEMO_PATIENT.name}`, x: MARGIN + 10, y: Y(topY + 24),
    size: 9, bold: true, color: [15, 23, 42] });
  lines.push({ text: `Patient ID: ${DEMO_PATIENT.id}`, x: MARGIN + 10, y: Y(topY + 36),
    size: 8, color: [71, 85, 105] });
  lines.push({ text: `Age: ${DEMO_PATIENT.age}   Gender: ${DEMO_PATIENT.gender}   Blood Group: ${DEMO_PATIENT.blood}`, x: MARGIN + 10, y: Y(topY + 47),
    size: 8, color: [71, 85, 105] });

  lines.push({ text: `Phone: ${DEMO_PATIENT.phone}`, x: col2, y: Y(topY + 24),
    size: 8, color: [71, 85, 105] });
  lines.push({ text: `Insurer: ${DEMO_PATIENT.insurer}`, x: col2, y: Y(topY + 36),
    size: 8, color: [71, 85, 105] });
  lines.push({ text: `Policy: ${DEMO_PATIENT.policy}`, x: col2, y: Y(topY + 47),
    size: 8, color: [71, 85, 105] });

  return topY + 62;
}

// ============================================================
// DEMO DISCLAIMER BLOCK
// ============================================================
function pdfDisclaimer(lines, topY) {
  lines.push({ type: 'rect', x: MARGIN, y: Y(topY) - 28, w: CONTENT_W, h: 28,
    fill: [254, 243, 199] });
  lines.push({ text: 'EDUCATIONAL / DEMO DATA — NOT A REAL MEDICAL RECORD',
    x: MARGIN + 10, y: Y(topY + 12), size: 8, bold: true, color: [146, 64, 14] });
  lines.push({ text: 'All values in this report are sample data for demonstration purposes only. Do not use for medical decisions.',
    x: MARGIN + 10, y: Y(topY + 22), size: 7, color: [146, 64, 14] });
  return topY + 36;
}

// ============================================================
// SECTION HEADER HELPER
// ============================================================
function pdfSectionHeader(lines, topY, text) {
  lines.push({ type: 'rect', x: MARGIN, y: Y(topY) - 18, w: CONTENT_W, h: 18,
    fill: [30, 41, 59] });
  lines.push({ text: text, x: MARGIN + 8, y: Y(topY + 5),
    size: 8, bold: true, color: [0, 217, 255] });
  return topY + 22;
}

// ============================================================
// KEY-VALUE ROW HELPER
// ============================================================
function pdfKVRow(lines, topY, label, value, yOffset = 0) {
  lines.push({ text: label, x: MARGIN + 8, y: Y(topY + yOffset),
    size: 8, bold: true, color: [100, 116, 139] });
  lines.push({ text: String(value || '—'), x: MARGIN + 120, y: Y(topY + yOffset),
    size: 8, color: [15, 23, 42] });
}

// ============================================================
// FOOTER
// ============================================================
function pdfFooter(lines) {
  const footY = PAGE_H - 30;
  lines.push({ type: 'line', x1: MARGIN, y1: footY + 10, x2: PAGE_W - MARGIN, y2: footY + 10,
    color: [226, 232, 240], lineWidth: 0.5 });
  lines.push({ text: `Generated by Medinexus — Smart Doctor Connect  |  Demo Report — Not a Real Medical Document  |  ${new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}`,
    x: MARGIN, y: footY - 4, size: 6, color: [148, 163, 184] });
}

// ============================================================
// PUBLIC: DOWNLOAD LAB REPORT
// ============================================================
export function downloadLabReport(lab, btn) {
  // Prevent duplicate download (debounce)
  if (btn) {
    if (btn._downloading) return;
    btn._downloading = true;
    const originalHtml = btn.innerHTML;
    btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg> Preparing…`;
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
      btn._downloading = false;
    }, 2500);
  }

  const lines = [];
  let cursor = 0;

  cursor = pdfHeader(lines, cursor, 'LAB REPORT', lab.testName, lab.reportDate);
  cursor += 6;
  cursor = pdfPatientBlock(lines, cursor);
  cursor += 6;
  cursor = pdfDisclaimer(lines, cursor);
  cursor += 8;

  // Report meta
  cursor = pdfSectionHeader(lines, cursor, 'REPORT DETAILS');
  cursor += 6;
  pdfKVRow(lines, cursor, 'Test Name:',  lab.testName);
  cursor += 14;
  pdfKVRow(lines, cursor, 'Test Type:',  lab.testType);
  cursor += 14;
  pdfKVRow(lines, cursor, 'Report Date:', lab.reportDate);
  cursor += 14;
  pdfKVRow(lines, cursor, 'Laboratory:',  lab.laboratory);
  cursor += 14;
  pdfKVRow(lines, cursor, 'Ordered By:',  lab.orderedBy);
  cursor += 14;
  pdfKVRow(lines, cursor, 'Status:',      lab.resultLabel);
  cursor += 20;

  // Summary
  cursor = pdfSectionHeader(lines, cursor, 'CLINICAL SUMMARY');
  cursor += 6;
  // Word-wrap summary text into ~80-char lines
  const summWords = (lab.summary || '').split(' ');
  let summLine = '';
  const summLines = [];
  for (const w of summWords) {
    if ((summLine + w).length > 84) { summLines.push(summLine.trim()); summLine = ''; }
    summLine += w + ' ';
  }
  if (summLine.trim()) summLines.push(summLine.trim());
  for (const sl of summLines) {
    lines.push({ text: sl, x: MARGIN + 8, y: Y(cursor + 10), size: 8, color: [51, 65, 85] });
    cursor += 12;
  }
  cursor += 10;

  // Parameters table
  if (lab.parameters && lab.parameters.length > 0) {
    cursor = pdfSectionHeader(lines, cursor, 'SAMPLE REFERENCE VALUES  (Illustrative Demo Data Only)');
    cursor += 4;

    // Table header row
    lines.push({ type: 'rect', x: MARGIN, y: Y(cursor) - 16, w: CONTENT_W, h: 16, fill: [248, 250, 252] });
    const cols = [MARGIN + 4, MARGIN + 155, MARGIN + 280, MARGIN + 380];
    lines.push({ text: 'Parameter',    x: cols[0], y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
    lines.push({ text: 'Your Value',   x: cols[1], y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
    lines.push({ text: 'Ref. Range',   x: cols[2], y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
    lines.push({ text: 'Status',       x: cols[3], y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
    cursor += 18;

    for (let i = 0; i < lab.parameters.length; i++) {
      const p = lab.parameters[i];
      const rowBg = i % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
      lines.push({ type: 'rect', x: MARGIN, y: Y(cursor) - 14, w: CONTENT_W, h: 14, fill: rowBg });

      const valColor = p.flag === 'flagged' ? [220, 38, 38] : [15, 23, 42];
      const statusLbl = p.flag === 'flagged' ? 'HIGH' : 'NORMAL';
      const statusCol = p.flag === 'flagged' ? [220, 38, 38] : [34, 197, 94];

      lines.push({ text: p.name,       x: cols[0], y: Y(cursor + 2), size: 8, color: [15, 23, 42] });
      lines.push({ text: p.value,      x: cols[1], y: Y(cursor + 2), size: 8, bold: p.flag === 'flagged', color: valColor });
      lines.push({ text: p.reference,  x: cols[2], y: Y(cursor + 2), size: 7, color: [71, 85, 105] });
      lines.push({ text: statusLbl,    x: cols[3], y: Y(cursor + 2), size: 7, bold: true, color: statusCol });
      cursor += 14;
    }
    cursor += 8;
  }

  pdfFooter(lines);

  const blob = buildPdf(lines);
  const safeName = lab.testName.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_');
  triggerDownload(blob, `Medinexus_${safeName}_Report.pdf`);
}

// ============================================================
// PUBLIC: DOWNLOAD PRESCRIPTION
// ============================================================
export function downloadPrescription(rx, btn) {
  if (btn) {
    if (btn._downloading) return;
    btn._downloading = true;
    const orig = btn.innerHTML;
    btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg> Preparing…`;
    btn.disabled = true;
    setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; btn._downloading = false; }, 2500);
  }

  const lines = [];
  let cursor = 0;

  cursor = pdfHeader(lines, cursor, 'PRESCRIPTION', `${rx.medicineName} ${rx.medicineStrength}`, rx.prescribedDate);
  cursor += 6;
  cursor = pdfPatientBlock(lines, cursor);
  cursor += 6;
  cursor = pdfDisclaimer(lines, cursor);
  cursor += 8;

  cursor = pdfSectionHeader(lines, cursor, 'PRESCRIPTION DETAILS');
  cursor += 6;

  const fields = [
    ['Medicine:',    `${rx.medicineName} ${rx.medicineStrength}`],
    ['Type:',        rx.medicineType],
    ['Dosage:',      rx.dosage],
    ['Frequency:',   rx.frequency],
    ['Route:',       rx.route],
    ['Doctor:',      `${rx.doctor} — ${rx.doctorRole}`],
    ['Prescribed:',  rx.prescribedDate],
    ['Start Date:',  rx.startDate],
    ['End Date:',    rx.endDate],
    ['Duration:',    rx.duration],
    ['Status:',      rx.statusLabel],
    ['Refills:',     `${rx.refillsRemaining} refill(s) remaining`],
    ['Category:',    rx.category],
  ];
  for (const [lbl, val] of fields) {
    pdfKVRow(lines, cursor, lbl, val);
    cursor += 14;
  }
  cursor += 10;

  cursor = pdfSectionHeader(lines, cursor, 'INSTRUCTIONS');
  cursor += 6;
  const instrWords = (rx.instructions || '').split(' ');
  let instrLine = '';
  const instrLines = [];
  for (const w of instrWords) {
    if ((instrLine + w).length > 84) { instrLines.push(instrLine.trim()); instrLine = ''; }
    instrLine += w + ' ';
  }
  if (instrLine.trim()) instrLines.push(instrLine.trim());
  for (const il of instrLines) {
    lines.push({ text: il, x: MARGIN + 8, y: Y(cursor + 10), size: 8, color: [51, 65, 85] });
    cursor += 12;
  }
  cursor += 12;

  cursor = pdfSectionHeader(lines, cursor, 'COMMON SIDE EFFECTS (General Information)');
  cursor += 10;
  lines.push({ text: rx.sideEffects || 'Generally well tolerated.', x: MARGIN + 8, y: Y(cursor),
    size: 8, color: [51, 65, 85] });

  pdfFooter(lines);

  const blob = buildPdf(lines);
  const safeName = rx.medicineName.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_');
  triggerDownload(blob, `Medinexus_${safeName}_${rx.medicineStrength.replace(/\s/g, '')}_Prescription.pdf`);
}

// ============================================================
// PUBLIC: DOWNLOAD HEALTH TIMELINE SUMMARY
// ============================================================
export function downloadTimelineSummary(timelineData, btn) {
  if (btn) {
    if (btn._downloading) return;
    btn._downloading = true;
    const orig = btn.innerHTML;
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg> Preparing…`;
    btn.disabled = true;
    setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; btn._downloading = false; }, 3000);
  }

  const lines = [];
  let cursor = 0;
  const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  cursor = pdfHeader(lines, cursor, 'HEALTH TIMELINE', 'Complete Medical Record Summary', now);
  cursor += 6;
  cursor = pdfPatientBlock(lines, cursor);
  cursor += 6;
  cursor = pdfDisclaimer(lines, cursor);
  cursor += 8;

  cursor = pdfSectionHeader(lines, cursor, `HEALTH EVENTS SUMMARY  (${timelineData.length} Total)`);
  cursor += 6;

  // Column headers
  lines.push({ type: 'rect', x: MARGIN, y: Y(cursor) - 16, w: CONTENT_W, h: 16, fill: [248, 250, 252] });
  lines.push({ text: 'Date',       x: MARGIN + 4, y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
  lines.push({ text: 'Category',   x: MARGIN + 75, y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
  lines.push({ text: 'Event',      x: MARGIN + 145, y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
  lines.push({ text: 'Provider',   x: MARGIN + 335, y: Y(cursor + 3), size: 7, bold: true, color: [71, 85, 105] });
  cursor += 18;

  const items = [...(timelineData || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  for (let i = 0; i < items.length && cursor < 740; i++) {
    const evt = items[i];
    const rowBg = i % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
    lines.push({ type: 'rect', x: MARGIN, y: Y(cursor) - 14, w: CONTENT_W, h: 14, fill: rowBg });

    const evtName = (evt.event || '').substring(0, 38);
    const provider = (evt.doctor || evt.provider || evt.source || '').substring(0, 25);
    const cat = (evt.category || '').charAt(0).toUpperCase() + (evt.category || '').slice(1);

    lines.push({ text: evt.date || '',  x: MARGIN + 4,   y: Y(cursor + 2), size: 7, color: [15, 23, 42] });
    lines.push({ text: cat,             x: MARGIN + 75,  y: Y(cursor + 2), size: 7, color: [71, 85, 105] });
    lines.push({ text: evtName,         x: MARGIN + 145, y: Y(cursor + 2), size: 7, color: [15, 23, 42] });
    lines.push({ text: provider,        x: MARGIN + 335, y: Y(cursor + 2), size: 7, color: [71, 85, 105] });
    cursor += 14;
  }

  pdfFooter(lines);

  const blob = buildPdf(lines);
  triggerDownload(blob, `Medinexus_Health_Timeline_Summary.pdf`);
}

// ============================================================
// PUBLIC: DOWNLOAD TELEMEDICINE CONSULTATION SUMMARY
// ============================================================
export function downloadConsultationSummary(summary, btn) {
  if (btn) {
    if (btn._downloading) return;
    btn._downloading = true;
    const orig = btn.innerHTML;
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg> Preparing…`;
    btn.disabled = true;
    setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; btn._downloading = false; }, 3000);
  }

  const lines = [];
  let cursor = 0;
  const now = summary.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  cursor = pdfHeader(lines, cursor, 'TELEMEDICINE SUMMARY', `Consultation with ${summary.doctorName || 'Doctor'}`, now);
  cursor += 6;
  cursor = pdfPatientBlock(lines, cursor);
  cursor += 6;
  cursor = pdfDisclaimer(lines, cursor);
  cursor += 8;

  // Session Details
  cursor = pdfSectionHeader(lines, cursor, 'SESSION METRICS & DETAILS');
  cursor += 6;
  pdfKVRow(lines, cursor, 'Doctor:', `${summary.doctorName || 'Dr. Sarah Wilson'} (${summary.doctorSpecialty || 'Cardiology'})`);
  cursor += 13;
  pdfKVRow(lines, cursor, 'Consultation ID:', summary.consultationId || 'MN-TELE-88421');
  cursor += 13;
  pdfKVRow(lines, cursor, 'Date & Time:', `${summary.date || now} at ${summary.time || '10:30 AM'}`);
  cursor += 13;
  pdfKVRow(lines, cursor, 'Duration:', summary.duration || '15 min 24 sec');
  cursor += 13;
  pdfKVRow(lines, cursor, 'Type & Status:', `${summary.type || 'Video Consultation (Encrypted)'} — ${summary.status || 'COMPLETED'}`);
  cursor += 18;

  // Clinical Summary & Assessment
  cursor = pdfSectionHeader(lines, cursor, 'CLINICAL DISCUSSION & ASSESSMENT');
  cursor += 6;
  const discussionPoints = summary.discussion || [
    'Reviewed resting vitals telemetry: Heart rate 72 bpm, BP 122/80 mmHg (controlled).',
    'Addressed patient inquiry regarding evening fatigue and exercise tolerance.',
    'Confirmed tolerance of Atorvastatin 20mg with no myopathy or muscle discomfort reported.',
    'Assessed seasonal allergen response; patient reports stable symptom relief.'
  ];
  for (const dp of discussionPoints) {
    lines.push({ text: `•  ${dp}`, x: MARGIN + 8, y: Y(cursor + 2), size: 7.5, color: [51, 65, 85] });
    cursor += 13;
  }
  cursor += 6;

  // Doctor's Recommendations
  cursor = pdfSectionHeader(lines, cursor, "DOCTOR'S RECOMMENDATIONS & NEXT STEPS");
  cursor += 6;
  const recommendations = summary.recommendations || [
    'Maintain daily Atorvastatin 20mg oral regimen at bedtime.',
    'Log blood pressure twice weekly in Medinexus patient portal.',
    'Continue moderate cardiovascular exercise (30 mins daily walking).',
    'Follow-up video consultation recommended in 3 months.'
  ];
  for (const rec of recommendations) {
    lines.push({ text: `✓  ${rec}`, x: MARGIN + 8, y: Y(cursor + 2), size: 7.5, color: [30, 41, 59], bold: true });
    cursor += 13;
  }
  cursor += 6;

  // Patient Notes if provided
  if (summary.patientNotes && summary.patientNotes.trim()) {
    cursor = pdfSectionHeader(lines, cursor, 'PATIENT CONSULTATION NOTES (Entered during call)');
    cursor += 6;
    const noteWords = summary.patientNotes.split(' ');
    let noteLine = '';
    const noteLines = [];
    for (const w of noteWords) {
      if ((noteLine + w).length > 80) { noteLines.push(noteLine.trim()); noteLine = ''; }
      noteLine += w + ' ';
    }
    if (noteLine.trim()) noteLines.push(noteLine.trim());
    for (const nl of noteLines) {
      lines.push({ text: nl, x: MARGIN + 8, y: Y(cursor + 2), size: 7.5, color: [71, 85, 105] });
      cursor += 12;
    }
  }

  pdfFooter(lines);

  const blob = buildPdf(lines);
  const safeDoc = (summary.doctorName || 'Doctor').replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_');
  triggerDownload(blob, `Medinexus_Consultation_Summary_${safeDoc}.pdf`);
}

