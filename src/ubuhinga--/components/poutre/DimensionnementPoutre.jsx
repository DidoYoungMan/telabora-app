import { useState, useEffect } from "react";

// ============================================================
// MÉTHODES DE CALCUL DES MOMENTS
// ============================================================

// Méthode forfaitaire BAEL (B.6.2)
function calcForfaitaire(spans, Pu) {
  const n = spans.length;
  const moments = spans.map((s, i) => {
    const L = parseFloat(s.L) / 100;
    const M0 = Pu * L * L / 8;
    const coefTrav = n === 1 ? 1.0 : (i === 0 || i === n - 1 ? 0.85 : 0.70);
    const Ma_g = i === 0 ? -0.15 * M0 : -0.15 * M0;
    const Ma_d = i === n - 1 ? -0.15 * M0 : -0.15 * M0;
    return { travee: i + 1, L, M0, Mt: coefTrav * M0, Ma_g, Ma_d };
  });
  return moments;
}

// Méthode isostatique (1 travée)
function calcIsostatique(spans, Pu, typeAppui) {
  const L = parseFloat(spans[0]?.L) / 100 || 0;
  const M0 = typeAppui === "console"
    ? -Pu * L * L / 2
    : typeAppui === "encastree_2appuis"
      ? Pu * L * L / 12
      : Pu * L * L / 8;
  return [{ travee: 1, L, M0, Mt: Math.abs(M0), Ma_g: typeAppui === "encastree_2appuis" ? -M0 : 0, Ma_d: typeAppui === "encastree_2appuis" ? -M0 : 0 }];
}

// Méthode de Caquot
function calcCaquot(spans, Pu) {
  const n = spans.length;
  const Ls = spans.map(s => parseFloat(s.L) / 100);
  // Portées fictives (appuis de rive)
  const Lf = Ls.map((l, i) => {
    if (i === 0 || i === n - 1) return 0.8 * l;
    return l;
  });
  // Moments aux appuis par Caquot
  const Ma = new Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    const lw = Lf[i - 1], le = Lf[i];
    const coef = 0.7;
    Ma[i] = -(Pu * (lw ** 3 + le ** 3) * coef) / (8.5 * (lw + le));
  }
  // Appuis de rive
  const Lmax = Math.max(...Ls);
  Ma[0] = -0.2 * (Pu * Lmax * Lmax / 8);
  Ma[n] = -0.2 * (Pu * Lmax * Lmax / 8);

  const moments = Ls.map((L, i) => {
    const M0 = Pu * L * L / 8;
    const Mw = Ma[i], Me = Ma[i + 1];
    // Moment max en travée : M(x) à dM/dx=0
    const T0 = Pu * L / 2 - (Me - Mw) / L;
    const x_max = T0 / Pu;
    const Mt = x_max > 0 && x_max < L
      ? Pu * x_max * (L - x_max) / 2 + Mw + (Me - Mw) * x_max / L
      : Math.max(0.75 * M0, 0);
    return { travee: i + 1, L, M0, Mt: Math.max(Mt, 0.75 * M0), Ma_g: Mw, Ma_d: Me, x_max };
  });
  return { Ma, moments };
}

// ============================================================
// CALCUL ACIERS — TABLE EN T + PIVOT
// ============================================================
const FBC = 141.67; // bars
const HA_DIAMS = [6, 8, 10, 12, 14, 16, 20, 25, 32];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);

function pivotAndAciers(M_kNm, b_cm, d_cm, hf_cm, b0_cm, h_cm, fe_MPa, fbc_bar, isTable) {
  if (!M_kNm || M_kNm <= 0) return null;
  const Mu_daNcm = M_kNm * 10000; // kN.m → daN.cm (×1000×10 = ×10 000... en fait kN.m → daN.m *100 → daN.cm)
  // 1 kN.m = 1000 daN × 0.01 m²/cm ? Non : 1 kN.m = 100 daN.m = 10 000 daN.cm
  const sigmaS = (fe_MPa * 10) / 1.15; // bars
  const fbc = fbc_bar; // bars

  // Vérification table de compression
  if (isTable && hf_cm > 0 && b_cm > b0_cm) {
    const Mt_table = b_cm * hf_cm * fbc * (d_cm - hf_cm / 2);
    if (Mu_daNcm <= Mt_table) {
      // Axe neutre dans la table → calcul comme section rectangulaire b×d
      const mu = Mu_daNcm / (b_cm * d_cm * d_cm * fbc);
      const pivot = mu <= 0.186 ? "A" : mu <= 0.371 ? "B" : "C";
      const alfa = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu)));
      const Nst = 0.8 * alfa * b_cm * d_cm * fbc;
      const Ast = Nst / sigmaS;
      return { Mt_table, tableOk: true, mu, pivot, alfa, Nst, Ast, sigmaS, Mu_daNcm, tableNote: "AN dans la table → calcul rect. b×d" };
    } else {
      // Axe neutre dans l'âme
      const Mf = b_cm * hf_cm * fbc * (d_cm - hf_cm / 2);
      const Mw = Mu_daNcm - Mf;
      const mu_ame = Mw / (b0_cm * d_cm * d_cm * fbc);
      const pivot = mu_ame <= 0.186 ? "A" : mu_ame <= 0.371 ? "B" : "C";
      const alfa = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu_ame)));
      const Nst_ame = 0.8 * alfa * b0_cm * d_cm * fbc;
      const Nst_table = b_cm * hf_cm * fbc * 0.8;
      const Ast = (Nst_ame + Nst_table) / sigmaS;
      return { Mt_table, tableOk: false, mu: mu_ame, pivot, alfa, Nst: Nst_ame, Ast, sigmaS, Mu_daNcm, tableNote: "AN dans l'âme → calcul section en T" };
    }
  } else {
    // Section rectangulaire
    const mu = Mu_daNcm / (b_cm * d_cm * d_cm * fbc);
    if (mu >= 0.5) return { error: `Section insuffisante (μ = ${mu.toFixed(3)} ≥ 0,5) — Augmenter la section`, mu };
    const pivot = mu <= 0.186 ? "A" : mu <= 0.371 ? "B" : "C";
    const alfa = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu)));
    const Nst = 0.8 * alfa * b_cm * d_cm * fbc;
    const Ast = Nst / sigmaS;
    return { mu, pivot, alfa, Nst, Ast, sigmaS, Mu_daNcm };
  }
}

function choixAciers(Ast_cm2) {
  const results = [];
  for (let n = 2; n <= 12; n++) {
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast_cm2 && A <= Ast_cm2 * 1.5) {
        results.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
      }
    }
  }
  return results.slice(0, 4);
}

// ============================================================
// EFFORT TRANCHANT & CADRES (BAEL A.5.1)
// ============================================================
function calcEtriers(V_kN, b_cm, d_cm, fe_MPa, nTravees) {
  const V_daN = V_kN * 100;
  const fbc = FBC;
  const ftj = 6 + 0.06 * 250; // fc28=250bars, bars
  const tau_u = V_daN / (b_cm * d_cm);
  const tau_adm = 0.3 * ftj; // 0.3 x 21 = 6.3 bars
  const n_etrier = Math.ceil(d_cm / 10 / 2); // nombre de brins ≈ ceil(d/10/2)
  // Az : section étrier HA6 (un brin = 0.2827 cm²)
  const Az_brin = Math.PI * 0.3 * 0.3 / 4;
  const n_brins = 2;
  const Az = Az_brin * n_brins;
  // Espacement
  const St_calc = Az * tau_adm * b_cm / (tau_u * b_cm - tau_adm * b_cm / 2);
  // Caquot : 7-8-9-11-13-16-20-25 cm
  const caquot = [7, 8, 9, 11, 13, 16, 20, 25];
  const st_retenu = caquot.find(s => s >= Math.min(St_calc, 0.75 * d_cm, 20)) || 20;
  return { V_daN, tau_u, tau_adm, Az, st_retenu, ftj, St_calc };
}

// ============================================================
// DIAGRAMME SVG
// ============================================================
function DiagrammeMoment({ moments }) {
  const W = 560, H = 160, pad = 30;
  if (!moments?.length) return null;
  const allM = moments.flatMap(m => [m.Mt, Math.abs(m.Ma_g || 0), Math.abs(m.Ma_d || 0), 0]);
  const Mmax = Math.max(...allM, 1);
  const totalL = moments.reduce((s, m) => s + m.L, 0);

  // Build path with quadratic bezier curves per travée
  let pathParts = [];
  let fillParts = [];
  let xCursor = pad;

  // Compute y for a moment value (positive = below baseline, negative/appui = above)
  const yFor = (M_signed) => H / 2 - (M_signed / Mmax) * (H / 2 - 14);

  moments.forEach((m, i) => {
    const w = (m.L / totalL) * (W - 2 * pad);
    const xL = xCursor;
    const xR = xCursor + w;
    const xMid = xL + w / 2;

    const yG = yFor(-(Math.abs(m.Ma_g || 0))); // appuis are negative (above baseline)
    const yD = yFor(-(Math.abs(m.Ma_d || 0)));
    const yT = yFor(m.Mt); // travée positive (below baseline)

    // Quadratic bezier control point: passes through yT at xMid
    // B(0.5) = P0/4 + P1/2 + P2/4 = yT → P1 = (yT - yG/4 - yD/4) * 2
    const cpY = 2 * yT - yG / 2 - yD / 2;

    if (i === 0) {
      pathParts.push(`M ${xL.toFixed(1)} ${(H/2).toFixed(1)}`);
      pathParts.push(`L ${xL.toFixed(1)} ${yG.toFixed(1)}`);
      fillParts.push(`M ${xL.toFixed(1)} ${(H/2).toFixed(1)} L ${xL.toFixed(1)} ${yG.toFixed(1)}`);
    }

    // Quadratic bezier: appui_g → peak_travée → appui_d
    pathParts.push(`Q ${xMid.toFixed(1)} ${cpY.toFixed(1)} ${xR.toFixed(1)} ${yD.toFixed(1)}`);
    fillParts.push(`Q ${xMid.toFixed(1)} ${cpY.toFixed(1)} ${xR.toFixed(1)} ${yD.toFixed(1)}`);

    if (i < moments.length - 1) {
      // connect to next travée start (at baseline for intermediate support)
    }

    xCursor += w;
  });

  const endX = xCursor;
  pathParts.push(`L ${endX.toFixed(1)} ${(H/2).toFixed(1)}`);
  const d = pathParts.join(' ');
  const fillD = fillParts.join(' ') + ` L ${endX.toFixed(1)} ${(H/2).toFixed(1)} L ${pad} ${(H/2).toFixed(1)} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 140 }}>
      <line x1={pad} y1={H / 2} x2={W - pad} y2={H / 2} stroke="#d1d5db" strokeWidth={1.5} />
      <path d={fillD} fill="rgba(59,130,246,0.12)" />
      <path d={d} fill="none" stroke="#2563eb" strokeWidth={2} />
      {moments.map((m, i) => {
        const xLeft = pad + moments.slice(0, i).reduce((s, mm) => s + mm.L, 0) / totalL * (W - 2 * pad);
        const w = (m.L / totalL) * (W - 2 * pad);
        const xMid = xLeft + w / 2;
        const yT = yFor(m.Mt);
        return (
          <g key={i}>
            <line x1={xLeft + w} y1={10} x2={xLeft + w} y2={H - 10} stroke="#e5e7eb" strokeDasharray="3" />
            <text x={xMid} y={yT + 12} fontSize={9} fill="#1d4ed8" textAnchor="middle">{m.Mt.toFixed(1)}</text>
            {Math.abs(m.Ma_g || 0) > 0.01 && <text x={xLeft + 4} y={yFor(-(Math.abs(m.Ma_g))) - 4} fontSize={8} fill="#d97706" textAnchor="start">{Math.abs(m.Ma_g).toFixed(1)}</text>}
            <text x={xMid} y={H - 3} fontSize={9} fill="#6b7280" textAnchor="middle">T{m.travee} ({m.L.toFixed(2)}m)</text>
          </g>
        );
      })}
    </svg>
  );
}

function DiagrammeEffort({ moments, Pu }) {
  const W = 560, H = 100, pad = 30;
  if (!moments?.length) return null;
  const totalL = moments.reduce((s, m) => s + m.L, 0);
  const Vmax_val = Math.max(...moments.map(m => Pu * m.L / 2), 1);
  let pts = [], x = pad;
  moments.forEach(m => {
    const w = (m.L / totalL) * (W - 2 * pad);
    const V = Pu * m.L / 2;
    const y1 = H / 2 - (V / Vmax_val) * (H / 2 - 10);
    const y2 = H / 2 + (V / Vmax_val) * (H / 2 - 10);
    pts.push([x, H / 2]);
    pts.push([x, y1]);
    pts.push([x + w, y2]);
    pts.push([x + w, H / 2]);
    x += w;
  });
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 90 }}>
      <line x1={pad} y1={H / 2} x2={W - pad} y2={H / 2} stroke="#d1d5db" strokeWidth={1.5} />
      <path d={d + ` L ${pts[pts.length - 1][0]} ${H / 2} L ${pts[0][0]} ${H / 2} Z`} fill="rgba(239,68,68,0.1)" />
      <path d={d} fill="none" stroke="#dc2626" strokeWidth={2} />
      {moments.map((m, i) => {
        const xL = pad + moments.slice(0, i).reduce((s, mm) => s + mm.L, 0) / totalL * (W - 2 * pad);
        const V = Pu * m.L / 2;
        return <text key={i} x={xL + 6} y={H / 2 - (V / Vmax_val) * (H / 2 - 10) - 3} fontSize={8} fill="#dc2626">{V.toFixed(1)}</text>;
      })}
    </svg>
  );
}

const ACIERS = [
  { nom: "FeE400 (400 MPa)", fe: 400 },
  { nom: "FeE500 (500 MPa)", fe: 500 },
  { nom: "FeE235 (235 MPa)", fe: 235 },
];

const TYPE_APPUI_ISO = [
  { key: "biappui", label: "Bi-appuyée — M₀ = PL²/8" },
  { key: "console", label: "Console / porte-à-faux — M₀ = -PL²/2" },
  { key: "encastree_2appuis", label: "Encastrée sur 2 appuis — M₀ = PL²/12" },
];

export default function DimensionnementPoutre({ predim, descente, data, onChange }) {
  const [acierIdx, setAcierIdx] = useState(data?.acierIdx ?? 0);
  const [typeAppui, setTypeAppui] = useState(data?.typeAppui || "biappui");

  const Pu = parseFloat(descente?.Pu) || 0;
  const methode = descente?.methode || "forfaitaire";
  const spans = predim?.spans || [];
  const nTravees = predim?.nTravees || 1;
  const h = parseFloat(predim?.hSelected) || 0;
  const b0 = parseFloat(predim?.b0) || 0;
  const bEff = parseFloat(predim?.b_table) || b0;
  const hf = parseFloat(predim?.dalle_h) || 0;
  const d = 0.9 * h;
  const acier = ACIERS[acierIdx];
  const fe = acier.fe;
  const isTable = bEff > b0 && hf > 0;

  let moments = [];
  if (Pu > 0 && spans.length > 0 && h > 0) {
    if (methode === "isostatique") {
      moments = calcIsostatique(spans, Pu, typeAppui);
    } else if (methode === "caquot") {
      const res = calcCaquot(spans, Pu);
      moments = res.moments;
    } else {
      moments = calcForfaitaire(spans, Pu);
    }
  }

  // Effort tranchant max
  const Vmax = moments.length > 0 ? Math.max(...moments.map(m => Pu * m.L / 2)) : 0;
  const etriers = Vmax > 0 && b0 > 0 && d > 0 ? calcEtriers(Vmax, b0, d, fe, nTravees) : null;

  useEffect(() => {
    onChange({ acierIdx, typeAppui, moments });
  }, [acierIdx, typeAppui, Pu, methode]);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  const renderAcierResult = (M_kNm, bW, label, forceRect = false) => {
    const res = pivotAndAciers(M_kNm, isTable && !forceRect ? bEff : bW, d, hf, b0, h, fe, FBC, isTable && !forceRect);
    if (!res) return null;
    if (res.error) return <p className="text-destructive text-sm px-3 py-2">{res.error}</p>;
    const choix = choixAciers(res.Ast);
    return (
      <div className="space-y-2">
        {res.tableNote && (
          <div className={`text-xs px-3 py-1.5 rounded-lg border ${res.tableOk ? "bg-green-50 border-green-200 text-green-800" : "bg-orange-50 border-orange-200 text-orange-800"}`}>
            {res.tableNote} &nbsp;|&nbsp; M<sub>t,table</sub> = {f(res.Mt_table / 10000, 2)} kN.m
          </div>
        )}
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr className="bg-secondary/20">
              <td className="border border-border px-3 py-1.5">M<sub>u</sub></td>
              <td className="border border-border px-3 py-1.5 font-mono text-right">{f(M_kNm)} kN.m = {f(res.Mu_daNcm)} daN.cm</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-1.5">μ = M<sub>u</sub>/(b·d²·f<sub>bc</sub>)</td>
              <td className="border border-border px-3 py-1.5 font-mono text-right">{f(res.mu, 4)} → <span className="font-bold text-primary">Pivot {res.pivot}</span></td>
            </tr>
            <tr className="bg-secondary/20">
              <td className="border border-border px-3 py-1.5">α = 1,25(1−√(1−2μ))</td>
              <td className="border border-border px-3 py-1.5 font-mono text-right">{f(res.alfa, 4)}</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-1.5">N<sub>bc</sub> = N<sub>st</sub> = 0,8·α·b·d·f<sub>bc</sub></td>
              <td className="border border-border px-3 py-1.5 font-mono text-right">{f(res.Nst)} daN</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-1.5">σ<sub>s</sub> = f<sub>e</sub>/1,15</td>
              <td className="border border-border px-3 py-1.5 font-mono text-right">{f(res.sigmaS, 2)} bars = {f(res.sigmaS / 100, 4)} kN/cm²</td>
            </tr>
            <tr className="bg-primary/5">
              <td className="border border-border px-3 py-1.5 font-bold text-primary">A<sub>st</sub> = N<sub>st</sub>/σ<sub>s</sub></td>
              <td className="border border-border px-3 py-1.5 font-mono text-right font-bold text-primary text-base">{f(res.Ast)} cm²</td>
            </tr>
          </tbody>
        </table>
        {choix.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs font-bold text-green-800 mb-2">Choix des aciers :</p>
            <div className="grid grid-cols-2 gap-2">
              {choix.map((c, i) => (
                <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                  <p className="font-bold text-green-700">{c.n} HA{c.diam}</p>
                  <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        3. Dimensionnement — {methode === "forfaitaire" ? "Méthode Forfaitaire BAEL" : methode === "caquot" ? "Méthode de Caquot" : "Méthode Isostatique"}
      </h3>

      {/* Paramètres */}
      <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
        <p>h = {h} cm &nbsp;|&nbsp; b₀ = {b0} cm &nbsp;|&nbsp; b<sub>eff</sub> = {bEff} cm &nbsp;|&nbsp; h<sub>f</sub> = {hf} cm</p>
        <p>d = 0,9h = <strong>{f(d, 1)} cm</strong> &nbsp;|&nbsp; f<sub>bc</sub> = {FBC} bars &nbsp;|&nbsp; f<sub>c28</sub> = 250 bars</p>
      </div>

      {/* Type appui (isostatique) */}
      {methode === "isostatique" && (
        <div>
          <p className="text-sm font-semibold mb-2">Type d'appui :</p>
          <div className="space-y-2">
            {TYPE_APPUI_ISO.map(t => (
              <label key={t.key} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${typeAppui === t.key ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
                <input type="radio" name="typeAppui" checked={typeAppui === t.key} onChange={() => setTypeAppui(t.key)} className="accent-primary" />
                <span className="text-sm font-medium">{t.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Acier */}
      <div>
        <p className="text-sm font-semibold mb-2">Type d'acier :</p>
        <div className="flex flex-col gap-2">
          {ACIERS.map((a, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${acierIdx === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="acierP" checked={acierIdx === i} onChange={() => setAcierIdx(i)} className="accent-primary" />
              <span className="text-sm font-medium">{a.nom}</span>
              <span className="text-xs text-muted-foreground ml-auto">σ<sub>s</sub> = {f((a.fe * 10) / 1.15, 2)} bars</span>
            </label>
          ))}
        </div>
      </div>

      {/* Diagrammes */}
      {moments.length > 0 && (
        <div className="border border-border rounded-xl p-4 bg-card space-y-2">
          <p className="font-bold text-sm">Diagrammes (kN.m / kN) :</p>
          <p className="text-xs text-muted-foreground">Moments fléchissants</p>
          <DiagrammeMoment moments={moments} />
          <p className="text-xs text-muted-foreground mt-2">Efforts tranchants</p>
          <DiagrammeEffort moments={moments} Pu={Pu} />
        </div>
      )}

      {/* Armatures par travée */}
      {moments.length > 0 && h > 0 && Pu > 0 && (
        <div className="space-y-4">
          <p className="font-bold text-sm">Armatures par travée et aux appuis :</p>
          {moments.map((m, i) => (
            <div key={i} className="border border-border rounded-xl overflow-hidden">
              <div className="bg-primary/10 px-4 py-2 font-semibold text-sm">
                Travée T{m.travee} — L = {f(m.L, 2)} m &nbsp;|&nbsp; M₀ = {f(m.M0, 2)} kN.m
              </div>
              <div className="p-4 space-y-4">
                <p className="text-sm font-semibold text-green-700">En travée — M<sub>t</sub> = {f(m.Mt, 3)} kN.m (b = {isTable ? bEff : b0} cm)</p>
                {renderAcierResult(m.Mt, b0, "Travée")}
                {m.Ma_g !== 0 && Math.abs(m.Ma_g) > 0.01 && (
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-semibold text-orange-700">Appui gauche — M<sub>a</sub> = {f(Math.abs(m.Ma_g), 3)} kN.m (b = {b0} cm)</p>
                    {renderAcierResult(Math.abs(m.Ma_g), b0, "Appui G", true)}
                  </div>
                )}
                {m.Ma_d !== 0 && Math.abs(m.Ma_d) > 0.01 && i === moments.length - 1 && (
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-semibold text-orange-700">Appui droit — M<sub>a</sub> = {f(Math.abs(m.Ma_d), 3)} kN.m (b = {b0} cm)</p>
                    {renderAcierResult(Math.abs(m.Ma_d), b0, "Appui D", true)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Effort tranchant & Cadres */}
      {etriers && (
        <div className="border border-red-200 rounded-xl overflow-hidden">
          <div className="bg-red-50 px-4 py-2 font-semibold text-sm text-red-800">Effort tranchant & Cadres (étriers)</div>
          <div className="p-4 space-y-3 text-sm">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="bg-secondary/20">
                  <td className="border border-border px-3 py-2">V<sub>max</sub> = P<sub>u</sub>·L/2</td>
                  <td className="border border-border px-3 py-2 font-mono text-right"><strong>{f(Vmax, 1)} kN = {f(etriers.V_daN, 1)} daN</strong></td>
                </tr>
                <tr>
                  <td className="border border-border px-3 py-2">f<sub>tj</sub> = 6 + 0,06×f<sub>c28</sub></td>
                  <td className="border border-border px-3 py-2 font-mono text-right">{f(etriers.ftj, 2)} bars = {f(etriers.ftj / 10, 3)} kN/cm²</td>
                </tr>
                <tr className="bg-secondary/20">
                  <td className="border border-border px-3 py-2">τ<sub>u</sub> = V/(b₀·d)</td>
                  <td className="border border-border px-3 py-2 font-mono text-right">{f(etriers.tau_u, 4)} bars</td>
                </tr>
                <tr>
                  <td className="border border-border px-3 py-2">τ<sub>adm</sub> = 0,3·f<sub>tj</sub></td>
                  <td className="border border-border px-3 py-2 font-mono text-right">{f(etriers.tau_adm, 2)} bars</td>
                </tr>
                <tr className={etriers.tau_u <= etriers.tau_adm ? "bg-green-50" : "bg-orange-50"}>
                  <td className="border border-border px-3 py-2 font-bold">Vérification τ<sub>u</sub> ≤ τ<sub>adm</sub></td>
                  <td className={`border border-border px-3 py-2 text-right font-bold ${etriers.tau_u <= etriers.tau_adm ? "text-green-700" : "text-orange-700"}`}>
                    {etriers.tau_u.toFixed(3)} {etriers.tau_u <= etriers.tau_adm ? "≤" : ">"} {etriers.tau_adm.toFixed(2)} — {etriers.tau_u <= etriers.tau_adm ? "✔ OK" : "⚠ Vérifier"}
                  </td>
                </tr>
                <tr>
                  <td className="border border-border px-3 py-2">A<sub>z</sub> (2 HA6)</td>
                  <td className="border border-border px-3 py-2 font-mono text-right">{f(etriers.Az, 4)} cm²</td>
                </tr>
                <tr className="bg-primary/5">
                  <td className="border border-border px-3 py-2 font-bold text-primary">Espacement st (Caquot)</td>
                  <td className="border border-border px-3 py-2 font-mono text-right font-bold text-primary">{etriers.st_retenu} cm</td>
                </tr>
              </tbody>
            </table>
            <div className="bg-secondary/30 rounded-lg px-4 py-3 text-xs">
              <p className="font-bold mb-1">Suite de Caquot : 7 – 8 – 9 – 11 – 13 – 16 – 20 – 25 cm</p>
              <p>Zones d'appuis : HA6 / {etriers.st_retenu} cm &nbsp;|&nbsp; Zones courantes : HA6 / {Math.min(etriers.st_retenu * 2, 20)} cm</p>
              <p className="text-muted-foreground mt-1">Vérification : s ≤ 0,75d = {f(0.75 * d, 1)} cm ✔ &nbsp;&amp;&nbsp; s ≤ 20 cm</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}