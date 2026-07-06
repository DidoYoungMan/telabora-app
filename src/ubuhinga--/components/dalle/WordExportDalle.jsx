/**
 * Export dalles BAEL en fichier Word (.docx) via un template HTML converti en blob.
 * Utilise la méthode "Word HTML" qui est universellement supportée.
 */

const HA8_area = Math.PI * 0.4 * 0.4 / 4;
const HA10_area = Math.PI * 0.5 * 0.5 / 4;

function fmt(n, dec = 3) {
  return n !== undefined && n !== null && !isNaN(n) ? Number(n).toFixed(dec) : "—";
}

function choixAciersText(choix) {
  if (!choix) return "—";
  return `${choix.nHA8} HA8/ml (st≈${choix.st8}cm, A=${fmt(choix.nHA8 * HA8_area)} cm²) ou ${choix.nHA10} HA10/ml (st≈${choix.st10}cm, A=${fmt(choix.nHA10 * HA10_area)} cm²)`;
}

function tableRow(label, value, bg = "#f9fafb") {
  return `<tr style="background:${bg}">
    <td style="border:1px solid #d1d5db;padding:6px 10px;font-weight:600;width:55%">${label}</td>
    <td style="border:1px solid #d1d5db;padding:6px 10px;font-family:monospace">${value}</td>
  </tr>`;
}

function sectionTitle(text) {
  return `<h3 style="color:#1d4ed8;margin-top:18px;margin-bottom:6px;font-size:13pt">${text}</h3>`;
}

function dalleSection(dalle, idx) {
  const p = dalle.predim || {};
  const d = dalle.descente || {};
  const dim = dalle.dim || {};
  const result = dim.result;

  const ACIERS = [
    { nom: "FeE400 (400 MPa)", fe: 400 },
    { nom: "FeE500 (500 MPa)", fe: 500 },
    { nom: "FeE235 (235 MPa)", fe: 235 },
  ];
  const acier = ACIERS[dim.acierIdx ?? 0];

  let dimHtml = "";
  if (result?.type === "un_sens") {
    dimHtml = `
      <table style="width:100%;border-collapse:collapse;font-size:10pt;margin-top:6px">
        ${tableRow("Mu = Pu × Lx² / 8", `${fmt(result.Mu)} kN.m`)}
        ${tableRow("μ = Mu×100 / (b·d²·fbc)", fmt(result.miu, 5), "#fff")}
        ${tableRow("α = 1,25(1−√(1−2μ))", fmt(result.alfa_calc, 5))}
        ${tableRow("Nst = 0,8·α·b·d·fbc", `${fmt(result.Nst * 100, 2)} daN`, "#fff")}
        ${tableRow("Ast = Nst / σs", `<strong>${fmt(result.Ast)} cm²/ml</strong>`)}
        ${tableRow("Choix armatures", choixAciersText(result.choix), "#fff")}
      </table>`;
  } else if (result?.type === "deux_sens") {
    dimHtml = `
      <p style="margin:4px 0;font-size:10pt">μx = ${fmt(result.mux, 4)} &nbsp;|&nbsp; μy/μx = ${fmt(result.muy_ratio, 4)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:10pt;margin-top:6px">
        <tr style="background:#dbeafe"><th style="border:1px solid #d1d5db;padding:5px 10px;text-align:left">Moment</th><th style="border:1px solid #d1d5db;padding:5px 10px;text-align:right">Valeur (kN.m)</th></tr>
        ${tableRow("M₀x = μx·Pu·Lx²", `${fmt(result.Mox)} kN.m`)}
        ${tableRow("M₀y = μy/μx × M₀x", `${fmt(result.Moy)} kN.m`, "#fff")}
        ${tableRow("Mtx = 0,85·M₀x", `${fmt(result.Mtx)} kN.m`)}
        ${tableRow("Mty = 0,85·M₀y", `${fmt(result.Mty)} kN.m`, "#fff")}
        ${tableRow("Max = 0,5·M₀x", `${fmt(result.Max)} kN.m`)}
        ${tableRow("May = 0,5·M₀y", `${fmt(result.May)} kN.m`, "#fff")}
      </table>
      <p style="margin-top:10px;font-weight:700;font-size:10pt">Armatures calculées :</p>
      <table style="width:100%;border-collapse:collapse;font-size:10pt">
        <tr style="background:#dbeafe">
          <th style="border:1px solid #d1d5db;padding:5px 10px;text-align:left">Position</th>
          <th style="border:1px solid #d1d5db;padding:5px 10px;text-align:right">Ast (cm²/ml)</th>
          <th style="border:1px solid #d1d5db;padding:5px 10px;text-align:left">Choix</th>
        </tr>
        ${["traveeX","traveeY","appuiX","appuiY"].map((k, i) => {
          const labels = ["Travée sens X", "Travée sens Y", "Appuis sens X", "Appuis sens Y"];
          const a = result[k];
          return `<tr style="background:${i%2===0?"#f9fafb":"#fff"}">
            <td style="border:1px solid #d1d5db;padding:5px 10px">${labels[i]}</td>
            <td style="border:1px solid #d1d5db;padding:5px 10px;text-align:right;font-weight:700">${fmt(a?.Ast)}</td>
            <td style="border:1px solid #d1d5db;padding:5px 10px;font-size:9pt">${choixAciersText(a?.choix)}</td>
          </tr>`;
        }).join("")}
      </table>`;
  }

  return `
    <div style="page-break-inside:avoid;margin-bottom:24px;border:1px solid #93c5fd;border-radius:6px;padding:14px">
      <h2 style="color:#1e40af;font-size:14pt;margin-bottom:10px;border-bottom:2px solid #bfdbfe;padding-bottom:6px">
        Panneau ${idx + 1} — ${dalle.nom}
      </h2>

      ${sectionTitle("1. Prédimensionnement")}
      <table style="width:100%;border-collapse:collapse;font-size:10pt">
        ${tableRow("Lx (petite côté)", `${p.lx ?? "—"} cm`)}
        ${tableRow("Ly (grande côté)", `${p.ly ?? "—"} cm`, "#fff")}
        ${tableRow("α = Lx/Ly", fmt(p.alfa, 3))}
        ${tableRow("Type de dalle", p.porteDansDeuxSens ? "Portant dans deux sens (α ≥ 0,4)" : "Portant dans un seul sens (α < 0,4)", "#fff")}
        ${tableRow("Épaisseur retenue ht", `${p.ht ?? "—"} cm`)}
        ${tableRow("d = 0,9 × ht", `${p.ht ? (0.9 * p.ht).toFixed(1) : "—"} cm`, "#fff")}
      </table>

      ${sectionTitle("2. Descente des charges")}
      <table style="width:100%;border-collapse:collapse;font-size:10pt">
        ${tableRow("Poids propre = ht × 25", `${p.ht ? ((p.ht / 100) * 25).toFixed(2) : "—"} kN/m²`)}
        ${tableRow("G total", `${fmt(d.G)} kN/ml`, "#fff")}
        ${tableRow("Q (charges exploitation)", `${fmt(d.Q)} kN/ml`)}
        ${tableRow("Pu = 1,35G + 1,5Q", `<strong>${fmt(d.Pu)} kN/ml</strong>`, "#fff")}
      </table>

      ${sectionTitle("3. Dimensionnement — " + (acier?.nom ?? ""))}
      ${dimHtml || '<p style="color:#6b7280;font-style:italic">Non calculé</p>'}
    </div>`;
}

export function exportDallesToWord(dalles) {
  const body = dalles.map((d, i) => dalleSection(d, i)).join("");

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8">
      <title>Calcul Dalles BAEL</title>
      <!--[if gte mso 9]>
      <xml><w:WordDocument><w:View>Print</w:View><w:Zoom>90</w:Zoom></w:WordDocument></xml>
      <![endif]-->
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; color: #111; margin: 2cm; }
        h1 { color: #1e3a8a; font-size: 16pt; text-align: center; border-bottom: 3px solid #1d4ed8; padding-bottom: 8px; }
        p { margin: 4px 0; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #d1d5db; padding: 5px 10px; }
      </style>
    </head>
    <body>
      <h1>Calcul des Dalles — Règles BAEL 91 rév. 99</h1>
      <p style="text-align:center;color:#6b7280;margin-bottom:20px">
        Document généré le ${new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
        &nbsp;·&nbsp; ${dalles.length} panneau(x)
      </p>
      ${body}
    </body>
    </html>`;

  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Calcul_Dalles_BAEL_${new Date().toISOString().slice(0, 10)}.doc`;
  a.click();
  URL.revokeObjectURL(url);
}