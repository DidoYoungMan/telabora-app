export function exportSemellesToWord(semelles, semellesFilantes, radier) {
  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? Number(n).toFixed(d) : "—");

  let html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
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
      .result { background: #eff6ff; border: 1px solid #93c5fd; padding: 8px 12px; border-radius: 4px; margin: 8px 0; }
      .ok { color: #15803d; font-weight: bold; }
    </style>
    </head><body>
    <h1>Calcul des Semelles — BAEL 91</h1>`;

  // Semelles isolées
  if (semelles?.length > 0) {
    html += `<h2>Semelles Isolées</h2>`;
    semelles.forEach(s => {
      const d = s.data || {};
      const Nu = parseFloat(d.Nu || 0) * 100;
      const sigma = parseFloat(d.sigmaSol || 0.745);
      const A = d.A || 0;
      const Ast = d.Ast_calc || 0;
      html += `
        <h3>${s.nom}</h3>
        <table>
          <tr><th>Paramètre</th><th>Valeur</th></tr>
          <tr><td>N<sub>u</sub></td><td>${f(Nu / 100, 1)} kN</td></tr>
          <tr><td>σ<sub>sol</sub> admissible</td><td>${f(sigma, 3)} bars</td></tr>
          <tr><td>Côté semelle A = √(Nu/σ)</td><td>${f(A, 0)} cm</td></tr>
          <tr><td>A<sub>st</sub></td><td>${f(Ast, 3)} cm²</td></tr>
        </table>`;
    });
  }

  // Semelles filantes
  if (semellesFilantes?.length > 0) {
    html += `<h2>Semelles Filantes</h2>`;
    semellesFilantes.forEach(s => {
      const d = s.data || {};
      html += `
        <h3>${s.nom}</h3>
        <table>
          <tr><th>Paramètre</th><th>Valeur</th></tr>
          <tr><td>N<sub>u</sub></td><td>${d.Nu || "—"} kN</td></tr>
          <tr><td>N<sub>ser</sub></td><td>${d.Ns || "—"} kN</td></tr>
          <tr><td>σ<sub>sol</sub></td><td>${d.sigmaSol || "—"} kN/m²</td></tr>
          <tr><td>Largeur B</td><td>${f(d.B, 2)} m</td></tr>
          <tr><td>Hauteur h</td><td>${d.hSelected || "—"} cm</td></tr>
          <tr><td>A<sub>st</sub></td><td>${f(d.Ast, 3)} cm²/ml</td></tr>
        </table>`;
    });
  }

  // Radier
  if (radier?.Lx) {
    html += `
      <h2>Radier Général</h2>
      <table>
        <tr><th>Paramètre</th><th>Valeur</th></tr>
        <tr><td>N<sub>u</sub></td><td>${radier.Nu || "—"} kN</td></tr>
        <tr><td>Lx × Ly</td><td>${radier.Lx} m × ${radier.Ly} m</td></tr>
        <tr><td>σ<sub>sol</sub></td><td>${radier.sigmaSol || "—"} kN/m²</td></tr>
        <tr><td>Épaisseur h</td><td>${radier.hSelected || "—"} cm</td></tr>
      </table>`;
  }

  html += `</body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "semelles_bael.doc";
  a.click();
  URL.revokeObjectURL(url);
}