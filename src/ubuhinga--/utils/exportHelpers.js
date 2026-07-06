// =============================================
// Utilitaires d'export Word / PDF / Excel
// =============================================

// Word (HTML blob)
export function downloadWord(htmlContent, filename = "export.doc") {
  const full = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
  <head><meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; font-size: 11pt; margin: 2cm; }
    h1 { color: #1d4ed8; font-size: 16pt; border-bottom: 2px solid #1d4ed8; padding-bottom: 6px; }
    h2 { color: #1e40af; font-size: 13pt; margin-top: 20px; }
    h3 { color: #1d4ed8; font-size: 11pt; }
    table { border-collapse: collapse; width: 100%; margin: 10px 0; }
    th { background: #dbeafe; color: #1e3a8a; padding: 6px 10px; border: 1px solid #93c5fd; text-align: left; }
    td { padding: 5px 10px; border: 1px solid #cbd5e1; }
    tr:nth-child(even) { background: #f8fafc; }
    .ok { color: #15803d; font-weight: bold; }
    .warn { color: #b45309; font-weight: bold; }
  </style></head><body>${htmlContent}</body></html>`;
  const blob = new Blob(['\ufeff', full], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// Excel (CSV)
export function downloadExcel(rows, filename = "export.csv") {
  // rows: array of arrays [[header1, header2], [val1, val2], ...]
  const csv = rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// PDF via jsPDF
export async function downloadPDF(htmlContent, filename = "export.pdf") {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  // Strip HTML tags for simple text rendering
  const tmp = document.createElement("div");
  tmp.innerHTML = htmlContent;
  const text = tmp.innerText || tmp.textContent || "";
  const lines = doc.splitTextToSize(text, 180);
  let y = 15;
  lines.forEach(line => {
    if (y > 280) { doc.addPage(); y = 15; }
    doc.setFontSize(10);
    doc.text(line, 15, y);
    y += 5;
  });
  doc.save(filename);
}