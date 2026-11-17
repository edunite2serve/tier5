// FARM STEW IMPACT360 — bilingual report export (PDF + Word) with side-by-side translation preview
import { FARM_STEW_LOGO_URL } from "./export-document";
import type { Dict, Locale } from "./i18n/types";
import { LOCALE_META } from "./i18n/types";

export interface ReportContent {
  title: string;
  type: string;
  period: string;
  preparedBy: string;
  overview: string;
  metrics: { label: string; value: string }[];
  narrative: string;
}

// Build a side-by-side HTML preview comparing English source vs translated content.
export function buildBilingualPreviewHtml(
  en: ReportContent,
  translated: ReportContent,
  locale: Locale,
): string {
  const meta = LOCALE_META[locale] ?? { name: String(locale), label: String(locale) };
  const rows = en.metrics
    .map((m, i) => {
      const tm = translated.metrics[i] ?? { label: m.label, value: m.value };
      return `<tr>
      <td><strong>${m.label}</strong><br/><span style="color:#475569">${m.value}</span></td>
      <td><strong>${tm.label}</strong><br/><span style="color:#475569">${tm.value}</span></td>
    </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<title>Bilingual Preview — ${en.title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  body { font-family: 'Inter', sans-serif; margin: 0; padding: 32px; background: #f8fafc; color: #0f172a; }
  .letterhead { display:flex; justify-content:space-between; align-items:center; border-bottom: 3px solid #4F8A3D; padding-bottom: 16px; margin-bottom: 24px; }
  .letterhead img { max-height: 56px; }
  .org { text-align:right; font-size: 12px; color:#475569; }
  .org b { color:#14532D; font-size: 16px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  .sub { color:#64748b; font-size: 13px; margin-bottom: 20px; }
  .grid { display:grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .col { background:#fff; border:1px solid #e2e8f0; border-radius: 10px; padding: 18px; }
  .col h2 { font-size: 14px; margin: 0 0 12px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0; color:#14532D; text-transform:uppercase; letter-spacing:.4px; }
  .col h3 { font-size: 13px; margin: 14px 0 4px; color:#0f172a; }
  .col p { font-size: 13px; line-height: 1.55; color:#334155; margin: 4px 0; }
  table { width:100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
  td { border: 1px solid #e2e8f0; padding: 8px 10px; vertical-align: top; }
  .badge { display:inline-block; background:#EAF5E5; color:#14532D; padding:3px 10px; border-radius:9999px; font-size:11px; font-weight:600; }
  .meta { font-size:12px; color:#64748b; margin-bottom:14px; }
  @media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
  <div class="letterhead">
    <img src="${FARM_STEW_LOGO_URL}" alt="FARM STEW Logo" />
    <div class="org"><b>FARM STEW IMPACT360</b><br/>Bilingual Report Translation Preview</div>
  </div>
  <h1>${en.title}</h1>
  <div class="meta"><span class="badge">${en.type}</span> &nbsp; Period: ${en.period} &nbsp; • &nbsp; Prepared by ${en.preparedBy}</div>
  <div class="grid">
    <div class="col">
      <h2>English (Source)</h2>
      <h3>Report Overview</h3><p>${en.overview}</p>
      <h3>Key Metrics</h3>
      <table>${rows}</table>
      <h3>Narrative Summary</h3><p>${en.narrative}</p>
    </div>
    <div class="col">
      <h2>${meta.name} (Translation)</h2>
      <h3>${translated.overview ? "—" : ""}</h3><p>${translated.overview}</p>
      <h3>—</h3>
      <table>${rows}</table>
      <h3>—</h3><p>${translated.narrative}</p>
    </div>
  </div>
</body>
</html>`;
}

// Export a single-language branded report to a printable PDF window.
export function exportReportToPdf(content: ReportContent, dict: Dict): void {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow popups to export report documents.");
    return;
  }
  const rows = content.metrics
    .map((m) => `<tr><td><strong>${m.label}</strong></td><td>${m.value}</td></tr>`)
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<title>${content.title} — FARM STEW IMPACT360</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  body { font-family:'Inter',sans-serif; margin:0; padding:40px; color:#0f172a; line-height:1.5; }
  .letterhead { display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #4F8A3D; padding-bottom:18px; margin-bottom:24px; }
  .letterhead img { max-height:64px; }
  .org { text-align:right; font-size:12px; color:#475569; }
  .org b { color:#14532D; font-size:16px; }
  h1 { font-size:24px; margin:6px 0 4px; }
  .badge { display:inline-block; background:#EAF5E5; color:#14532D; padding:4px 12px; border-radius:9999px; font-size:11px; font-weight:700; text-transform:uppercase; }
  .meta { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:14px 16px; margin:18px 0; font-size:13px; display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  h2 { font-size:16px; color:#14532D; border-bottom:1.5px solid #cbd5e1; padding-bottom:6px; margin-top:26px; text-transform:uppercase; letter-spacing:.4px; }
  p { font-size:13px; color:#334155; margin:6px 0; }
  table { width:100%; border-collapse:collapse; margin:12px 0; font-size:12px; }
  th, td { border:1px solid #cbd5e1; padding:8px 10px; text-align:left; }
  th { background:#f1f5f9; font-weight:700; }
  .footer { margin-top:36px; border-top:1px solid #cbd5e1; padding-top:12px; font-size:11px; color:#64748b; display:flex; justify-content:space-between; }
  @media print { body { padding:20px; } .no-print { display:none; } }
</style>
</head>
<body>
  <div class="letterhead">
    <img src="${FARM_STEW_LOGO_URL}" alt="FARM STEW Logo" />
    <div class="org"><b>FARM STEW IMPACT360</b><br/>${dict["reports.farmstewConfidential"] ?? "Confidential Programme Report"}</div>
  </div>
  <span class="badge">${content.type}</span>
  <h1>${content.title}</h1>
  <div class="meta">
    <div><strong>${dict["reports.reportPeriod"] ?? "Reporting Period"}:</strong> ${content.period}</div>
    <div><strong>${dict["reports.preparedBy"] ?? "Prepared by"}:</strong> ${content.preparedBy}</div>
    <div><strong>${dict["reports.reportType"] ?? "Type"}:</strong> ${content.type}</div>
    <div><strong>Date:</strong> ${new Date().toLocaleDateString()}</div>
  </div>
  <h2>${dict["reports.sectionOverview"] ?? "Report Overview"}</h2>
  <p>${content.overview}</p>
  <h2>${dict["reports.sectionMetrics"] ?? "Key Metrics"}</h2>
  <table><thead><tr><th>${dict["reports.reportType"] ?? "Indicator"}</th><th>Value</th></tr></thead><tbody>${rows}</tbody></table>
  <h2>${dict["reports.sectionNarrative"] ?? "Narrative Summary"}</h2>
  <p>${content.narrative}</p>
  <div class="footer"><div>FARM STEW IMPACT360 • ${dict["reports.farmstewConfidential"] ?? ""}</div><div>Generated ${new Date().toLocaleDateString()}</div></div>
  <div class="no-print" style="margin-top:20px;text-align:center;">
    <button onclick="window.print()" style="background:#4F8A3D;color:#fff;border:none;padding:10px 24px;border-radius:6px;font-weight:700;cursor:pointer;">Print / Save as PDF</button>
  </div>
</body>
</html>`;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

// Export a single-language branded report as a Word (.doc) download.
export function exportReportToWord(content: ReportContent, dict: Dict): void {
  const rows = content.metrics
    .map((m) => `<tr><td><strong>${m.label}</strong></td><td>${m.value}</td></tr>`)
    .join("");
  const html = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head><meta charset="utf-8"><title>${content.title}</title>
<style>
  body { font-family:'Inter',Arial,sans-serif; font-size:11pt; color:#0f172a; }
  h1 { color:#14532D; font-size:20pt; }
  h2 { color:#14532D; font-size:14pt; border-bottom:1.5pt solid #cbd5e1; }
  table { border-collapse:collapse; width:100%; margin:10pt 0; }
  th, td { border:1pt solid #cbd5e1; padding:6pt; font-size:10pt; }
  th { background:#f1f5f9; font-weight:bold; }
  .meta { background:#f8fafc; border:1pt solid #e2e8f0; padding:10pt; }
</style></head>
<body>
  <div style="border-bottom:2pt solid #4F8A3D; padding-bottom:8pt;">
    <h1 style="margin:0;color:#14532D;">FARM STEW IMPACT360</h1>
    <p style="margin:2pt 0;font-size:10pt;color:#475569;">${dict["reports.farmstewConfidential"] ?? "Confidential Programme Report"}</p>
  </div>
  <h1>${content.title}</h1>
  <p><strong>${dict["reports.reportType"] ?? "Type"}:</strong> ${content.type} | <strong>${dict["reports.reportPeriod"] ?? "Period"}:</strong> ${content.period} | <strong>${dict["reports.preparedBy"] ?? "Prepared by"}:</strong> ${content.preparedBy}</p>
  <div class="meta"></div>
  <h2>${dict["reports.sectionOverview"] ?? "Report Overview"}</h2><p>${content.overview}</p>
  <h2>${dict["reports.sectionMetrics"] ?? "Key Metrics"}</h2>
  <table><tr><th>${dict["reports.reportType"] ?? "Indicator"}</th><th>Value</th></tr>${rows}</table>
  <h2>${dict["reports.sectionNarrative"] ?? "Narrative Summary"}</h2><p>${content.narrative}</p>
  <hr/><p style="font-size:9pt;color:#64748b;">Generated from FARM STEW IMPACT360 on ${new Date().toLocaleDateString()}</p>
</body></html>`;
  const blob = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${content.title.replace(/[^a-z0-9]+/gi, "-")}-FARM-STEW.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
