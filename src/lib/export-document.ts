import type { Proposal } from "./types";

export const FARM_STEW_LOGO_URL =
  "https://vibe.filesafe.space/1793728712642148316/attachments/a0c0c51e-7876-4a39-93bb-046ac67307b2.png";

export function exportProposalToPdf(proposal: Proposal) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow popups to export proposal documents.");
    return;
  }

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>${proposal.reference} - FARM STEW Proposal</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Raleway:wght@400;600;700;800&display=swap');
    body {
      font-family: 'Raleway', -apple-system, BlinkMacSystemFont, sans-serif;
      margin: 0;
      padding: 40px;
      color: #1a202c;
      background: #ffffff;
      line-height: 1.5;
    }
    .letterhead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #16a34a;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .letterhead img {
      max-height: 70px;
      width: auto;
    }
    .org-details {
      text-align: right;
      font-size: 12px;
      color: #4a5568;
    }
    .org-title {
      font-size: 18px;
      font-weight: 800;
      color: #15803d;
      letter-spacing: 0.5px;
    }
    h1 {
      font-size: 24px;
      color: #0f172a;
      margin-top: 10px;
      margin-bottom: 4px;
      font-weight: 800;
    }
    .badge {
      display: inline-block;
      background: #dcfce7;
      color: #15803d;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .meta-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      margin: 20px 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      font-size: 13px;
    }
    .meta-box strong {
      color: #334155;
    }
    h2 {
      font-size: 16px;
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 6px;
      margin-top: 28px;
      margin-bottom: 12px;
      color: #166534;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    p {
      font-size: 13px;
      color: #334155;
      margin: 6px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
    }
    .footer {
      margin-top: 40px;
      border-top: 1px solid #cbd5e1;
      padding-top: 12px;
      font-size: 11px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="letterhead">
    <div>
      <img src="${FARM_STEW_LOGO_URL}" alt="FARM STEW Logo" />
    </div>
    <div class="org-details">
      <div class="org-title">FARM STEW INTERNATIONAL</div>
      <div>Three-Year Program Proposal Document</div>
      <div>Email: info@farmstew.org &bull; Web: www.farmstew.org</div>
      <div>Official Proposal Document</div>
    </div>
  </div>

  <div style="display:flex; justify-content:space-between; align-items:flex-start;">
    <div>
      <span class="badge">${proposal.tier || "TIER 5 - Boots on the Ground"}</span>
      <h1>${proposal.title}</h1>
      <p style="color:#64748b; font-size:13px;">Reference Code: <strong>${proposal.reference}</strong> &bull; Status: <strong>${proposal.status}</strong></p>
    </div>
  </div>

  <div class="meta-box">
    <div><strong>Implementing Org:</strong> ${proposal.implementingOrg || proposal.organisation || "FARM STEW"}</div>
    <div><strong>Country:</strong> ${proposal.country}</div>
    <div><strong>Main Contact:</strong> ${proposal.mainContact || proposal.contactPerson} (${proposal.position || proposal.contactPosition})</div>
    <div><strong>Contact Email:</strong> ${proposal.email || proposal.contactEmail}</div>
    <div><strong>Contact Phone:</strong> ${proposal.phone || proposal.contactPhone}</div>
    <div><strong>Implementation Period:</strong> ${proposal.startDate} to ${proposal.endDate} (${proposal.startYear} - ${proposal.endYear})</div>
    <div><strong>Total Budget:</strong> ${proposal.currency} ${proposal.totalCost?.toLocaleString()}</div>
    <div><strong>Date Generated:</strong> ${new Date().toLocaleDateString()}</div>
  </div>

  <h2>Section 2: Project Description & Objectives</h2>
  <p><strong>Description:</strong> ${proposal.description || "N/A"}</p>
  <p><strong>Programme Objectives:</strong> ${proposal.objectives || "N/A"}</p>
  <p><strong>General Objective:</strong> ${proposal.generalObjective || "N/A"}</p>

  <h2>Section 3: Funding Summary</h2>
  <table>
    <thead>
      <tr>
        <th>Year</th>
        <th>Budget Allocated</th>
        <th>Currency</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Year 1</td>
        <td>${proposal.currency} ${(proposal.year1Budget || 0).toLocaleString()}</td>
        <td>${proposal.currency}</td>
        <td>Planned</td>
      </tr>
      <tr>
        <td>Year 2</td>
        <td>${proposal.currency} ${(proposal.year2Budget || 0).toLocaleString()}</td>
        <td>${proposal.currency}</td>
        <td>Planned</td>
      </tr>
      <tr>
        <td>Year 3</td>
        <td>${proposal.currency} ${(proposal.year3Budget || 0).toLocaleString()}</td>
        <td>${proposal.currency}</td>
        <td>Planned</td>
      </tr>
      <tr style="font-weight:700; background:#f8fafc;">
        <td>Total Programme Cost</td>
        <td>${proposal.currency} ${(proposal.totalCost || 0).toLocaleString()}</td>
        <td>${proposal.currency}</td>
        <td>${proposal.status}</td>
      </tr>
    </tbody>
  </table>

  <h2>Section 4: Project Locations & GPS Coordinates</h2>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Country</th>
        <th>District</th>
        <th>Trad. Authority</th>
        <th>Community Name</th>
        <th>Year</th>
        <th>GPS Coordinates</th>
      </tr>
    </thead>
    <tbody>
      ${
        proposal.locations && proposal.locations.length > 0
          ? proposal.locations
              .map(
                (loc, i) => `<tr>
            <td>${i + 1}</td>
            <td>${loc.country}</td>
            <td>${loc.district}</td>
            <td>${loc.traditionalAuthority}</td>
            <td><strong>${loc.community}</strong></td>
            <td>Year ${loc.year}</td>
            <td>${loc.lat}, ${loc.lng}</td>
          </tr>`,
              )
              .join("")
          : "<tr><td colspan='7'>No locations listed.</td></tr>"
      }
    </tbody>
  </table>

  <h2>Section 5: Target Population & Context</h2>
  <p><strong>Target Population:</strong> ${proposal.targetPopulation || "N/A"}</p>
  <p><strong>Demographics:</strong> ${proposal.demographics || "N/A"}</p>
  <p><strong>Location Description:</strong> ${proposal.locationDescription || "N/A"}</p>
  <p><strong>Poverty Situation:</strong> ${proposal.povertySituation || "N/A"}</p>
  <p><strong>Justification:</strong> ${proposal.justification || "N/A"}</p>

  <h2>Section 6: Three-Year Programme Cycle</h2>
  <p><strong>Year 1:</strong> ${proposal.cycleYear1 || "Community introduction, registration, weekly training, coaching"}</p>
  <p><strong>Year 2:</strong> ${proposal.cycleYear2 || "Continued coaching, volunteer engagement, new community rollout"}</p>
  <p><strong>Year 3:</strong> ${proposal.cycleYear3 || "Continued monitoring, final certification, sustainability assessment"}</p>

  <h2>Section 7: 5 FARM STEW Outcomes & 9 Outputs</h2>
  <p>Covers: Fight Hunger, Save Lives, Alleviate Poverty, Restore Hope, Promote Self-reliance.</p>
  <ul>
    ${(proposal.outcomes || []).map((o) => `<li><strong>${o.name}:</strong> ${o.expectedOutcome}</li>`).join("")}
  </ul>

  <div class="footer">
    <div>FARM STEW Program Management System &bull; Confidential NGO Proposal</div>
    <div>Document Reference: ${proposal.reference}</div>
  </div>

  <div class="no-print" style="margin-top:20px; text-align:center;">
    <button onclick="window.print()" style="background:#16a34a; color:#fff; border:none; padding:10px 24px; border-radius:6px; font-weight:700; cursor:pointer;">
      Print / Save as PDF
    </button>
  </div>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

export function exportProposalToWord(proposal: Proposal) {
  const content = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${proposal.reference}</title>
      <style>
        body { font-family: 'Raleway', Arial, sans-serif; font-size: 11pt; color: #1a202c; }
        h1 { color: #15803d; font-size: 20pt; }
        h2 { color: #166534; font-size: 14pt; border-bottom: 1.5pt solid #cbd5e1; }
        table { border-collapse: collapse; width: 100%; margin: 12pt 0; }
        th, td { border: 1pt solid #cbd5e1; padding: 6pt; font-size: 10pt; }
        th { background: #f1f5f9; font-weight: bold; }
        .meta { background: #f8fafc; border: 1pt solid #e2e8f0; padding: 10pt; }
      </style>
    </head>
    <body>
      <div style="border-bottom: 2pt solid #16a34a; padding-bottom: 10pt;">
        <h1 style="margin: 0; color: #15803d;">FARM STEW INTERNATIONAL</h1>
        <p style="margin: 2pt 0; font-size: 10pt; color: #4a5568;">THREE-YEAR PROGRAM PROPOSAL &bull; OFFICIAL DOCUMENT</p>
      </div>

      <h1>${proposal.title}</h1>
      <p><strong>Reference:</strong> ${proposal.reference} | <strong>Tier:</strong> ${proposal.tier || "TIER 5 - Boots on the Ground"}</p>
      <p><strong>Status:</strong> ${proposal.status}</p>

      <div class="meta">
        <p><strong>Implementing Organisation:</strong> ${proposal.implementingOrg || proposal.organisation}</p>
        <p><strong>Country:</strong> ${proposal.country}</p>
        <p><strong>Contact Person:</strong> ${proposal.mainContact || proposal.contactPerson} (${proposal.position || proposal.contactPosition})</p>
        <p><strong>Contact Email:</strong> ${proposal.email || proposal.contactEmail} | <strong>Phone:</strong> ${proposal.phone || proposal.contactPhone}</p>
        <p><strong>Implementation Period:</strong> ${proposal.startDate} - ${proposal.endDate}</p>
        <p><strong>Total Programme Cost:</strong> ${proposal.currency} ${(proposal.totalCost || 0).toLocaleString()}</p>
      </div>

      <h2>Section 2: Project Description & Objectives</h2>
      <p><strong>Description:</strong> ${proposal.description || "N/A"}</p>
      <p><strong>Programme Objectives:</strong> ${proposal.objectives || "N/A"}</p>
      <p><strong>General Objective:</strong> ${proposal.generalObjective || "N/A"}</p>

      <h2>Section 3: Funding Summary</h2>
      <table>
        <tr><th>Year</th><th>Budget</th><th>Currency</th></tr>
        <tr><td>Year 1</td><td>${(proposal.year1Budget || 0).toLocaleString()}</td><td>${proposal.currency}</td></tr>
        <tr><td>Year 2</td><td>${(proposal.year2Budget || 0).toLocaleString()}</td><td>${proposal.currency}</td></tr>
        <tr><td>Year 3</td><td>${(proposal.year3Budget || 0).toLocaleString()}</td><td>${proposal.currency}</td></tr>
        <tr><td><strong>Total</strong></td><td><strong>${(proposal.totalCost || 0).toLocaleString()}</strong></td><td><strong>${proposal.currency}</strong></td></tr>
      </table>

      <h2>Section 4: Project Locations</h2>
      <table>
        <tr><th>#</th><th>Country</th><th>District</th><th>T/A</th><th>Community</th><th>Year</th><th>GPS</th></tr>
        ${(proposal.locations || [])
          .map(
            (loc, i) =>
              `<tr><td>${i + 1}</td><td>${loc.country}</td><td>${loc.district}</td><td>${loc.traditionalAuthority}</td><td>${loc.community}</td><td>${loc.year}</td><td>${loc.lat}, ${loc.lng}</td></tr>`,
          )
          .join("")}
      </table>

      <h2>Section 5: Context & Demographics</h2>
      <p><strong>Target Population:</strong> ${proposal.targetPopulation || "N/A"}</p>
      <p><strong>Demographics:</strong> ${proposal.demographics || "N/A"}</p>
      <p><strong>Poverty Situation:</strong> ${proposal.povertySituation || "N/A"}</p>
      <p><strong>Justification:</strong> ${proposal.justification || "N/A"}</p>

      <hr/>
      <p style="font-size:9pt; color:#64748b;">Generated from FARM STEW Program Management System on ${new Date().toLocaleDateString()}</p>
    </body>
    </html>
  `;

  const blob = new Blob([content], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${proposal.reference || "proposal"}-FARM-STEW.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
