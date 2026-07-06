import { useState, useEffect } from "react";

const FC28 = 250; // bars
const N_EQ = 15;

const ACIERS = [
  { nom: "FeE400", fe: 400 },
  { nom: "FeE500", fe: 500 },
  { nom: "FeE235", fe: 235 },
];
const BARRES = [
  { label: "HA (Haute Adhérence) — η = 1,6", key: "HA", eta: 1.6 },
  { label: "Ronds Lisses — η = 1,0", key: "RL", eta: 1.0 },
];
const TYPE_FISS = [
  { label: "Peu préjudiciable", key: "peu" },
  { label: "Préjudiciable", key: "prej" },
  { label: "Très préjudiciable", key: "tres" },
];

function elsCalc({ M_ser_kNm, b_cm, d_cm, Ast_cm2, fe_MPa, eta, typeFiss }) {
  if (!M_ser_kNm || M_ser_kNm <= 0 || !b_cm || !d_cm || !Ast_cm2 || Ast_cm2 <= 0) return null;
  const M = M_ser_kNm * 10000; // daN.cm
  const A_coef = b_cm / 2;
  const B_coef = N_EQ * Ast_cm2;
  const C_coef = -N_EQ * Ast_cm2 * d_cm;
  const y = (-B_coef + Math.sqrt(B_coef * B_coef - 4 * A_coef * C_coef)) / (2 * A_coef);
  const I = (b_cm * y ** 3) / 3 + N_EQ * Ast_cm2 * (d_cm - y) ** 2;
  const sigma_bc = (M * y) / I;
  const sigma_s = eta * M * (d_cm - y) / I;
  // const sigma_s = N_EQ * M * (d_cm - y) / I;
  console.log("RROITEORUE---sigma_S", sigma_s, "N_EQ", N_EQ, "M", M, "d_cm", d_cm, "y", y, "I", I);
  console.log("const sigma_s = N_EQ * M * (d_cm - y) / I;")
  const sig_bc_adm = 0.6 * FC28;
  const ftj = 6 + 0.06 * FC28;
  const sig_s_adm = typeFiss === "peu"
    ? fe_MPa * 10
    : Math.min((2 / 3) * (fe_MPa * 10), 110 * Math.sqrt(eta * ftj));
  return {
    y, I, sigma_bc, sigma_s, sig_bc_adm, sig_s_adm, ftj,
    ok_bc: sigma_bc <= sig_bc_adm,
    ok_s: sigma_s <= sig_s_adm,
    verif_x: y < 0.8 * d_cm,
  };
}

export default function VerificationELSPoutre({ predim, descente, dim, data, onChange }) {
  const [barreType, setBarreType] = useState(data?.barreType || "HA");
  const [typeFiss, setTypeFiss] = useState(data?.typeFiss || "prej");
  // Ast par section : { "t1": "3.14", "a0": "2.01", ... }
  const [astMap, setAstMap] = useState(data?.astMap || {});

  const h = parseFloat(predim?.hSelected) || 0;
  const b0 = parseFloat(predim?.b0) || 0;
  const bEff = parseFloat(predim?.b_table) || b0;
  const d = 0.9 * h;
  const G = parseFloat(descente?.G) || 0;
  const Q = parseFloat(descente?.Q) || 0;
  const Pu = parseFloat(descente?.Pu) || 0;
  const acierIdx = dim?.acierIdx ?? 0;
  const fe_MPa = ACIERS[acierIdx]?.fe || 400;
  const moments = dim?.moments || [];
  const barreInfo = BARRES.find(b => b.key === barreType) || BARRES[0];
  const eta = barreInfo.eta;

  // Ratio ELS/ELU
  const serRatio = Pu > 0 ? (G + Q) / Pu : 0.75;

  const setAst = (key, val) => setAstMap(prev => ({ ...prev, [key]: val }));

  useEffect(() => {
    onChange({ barreType, typeFiss, astMap, done: Object.keys(astMap).length > 0 });
  }, [barreType, typeFiss, astMap]);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  const renderELS = (M_elu, b_cm, sectionKey, label, color = "blue") => {
    const M_ser = M_elu * serRatio;
    const Ast = parseFloat(astMap[sectionKey]) || 0;
    const res = Ast > 0 ? elsCalc({ M_ser_kNm: M_ser, b_cm, d_cm: d, Ast_cm2: Ast, fe_MPa, eta, typeFiss }) : null;
    
     console.log("RROITEORUE---RES", sectionKey);
    console.log("RROITEORUE---RES", label);
    console.log("RROITEORUE---RES",  res);
    console.log("RROITEORUE VALUER AVANT---RES", { M_elu, M_ser, b_cm, d, Ast, fe_MPa, eta, typeFiss });
    const borderColor = color === "orange" ? "border-orange-200" : "border-blue-200";
    const bgColor = color === "orange" ? "bg-orange-50" : "bg-blue-50";
    const textColor = color === "orange" ? "text-orange-800" : "text-blue-800";

   
    
    return (
      <div key={sectionKey} className={`border ${borderColor} rounded-xl overflow-hidden`}>
        <div className={`${bgColor} px-4 py-2 font-semibold text-sm ${textColor}`}>
          {label} — M<sub>ELU</sub> = {f(M_elu, 3)} kN.m → M<sub>ser</sub> = {f(M_ser, 3)} kN.m &nbsp;|&nbsp; b = {b_cm} cm
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">A<sub>st</sub> adopté (cm²)</label>
            <input type="number" value={astMap[sectionKey] || ""} onChange={e => setAst(sectionKey, e.target.value)}
              placeholder="Saisir les armatures retenues en ELU"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          {res && (
            <div className="space-y-2">
              <div className="bg-secondary/30 rounded-lg px-3 py-2 text-xs font-mono space-y-0.5">
                <p>y (axe neutre) = <strong>{f(res.y, 2)} cm</strong> &nbsp;|&nbsp; 0,8d = {f(0.8 * d, 2)} cm &nbsp;
                  <span className={res.verif_x ? "text-green-700 font-bold" : "text-red-700 font-bold"}>
                    {res.verif_x ? "✔ y < 0,8d" : "✗ y > 0,8d"}
                  </span>
                </p>
                <p>I<sub>fiss</sub> = {res.I.toFixed(1)} cm⁴</p>
              </div>
              <table className="w-full border-collapse text-sm">
                <thead><tr className="bg-primary/10">
                  <th className="border border-border px-3 py-1.5 text-left">Contrainte</th>
                  <th className="border border-border px-3 py-1.5 text-center">Calculée (bars)</th>
                  <th className="border border-border px-3 py-1.5 text-center">Admissible (bars)</th>
                  <th className="border border-border px-3 py-1.5 text-center">Vérif.</th>
                </tr></thead>
                <tbody>
                  <tr className={res.ok_bc ? "bg-green-50" : "bg-red-50"}>
                    <td className="border border-border px-3 py-1.5">σ<sub>bc</sub> = M·y/I</td>
                    <td className="border border-border px-3 py-1.5 text-center font-mono font-bold">{f(res.sigma_bc, 2)}</td>
                    <td className="border border-border px-3 py-1.5 text-center font-mono">{f(res.sig_bc_adm, 1)}</td>
                    <td className={`border border-border px-3 py-1.5 text-center font-bold ${res.ok_bc ? "text-green-700" : "text-red-700"}`}>{res.ok_bc ? "✔ OK" : "✗ NON"}</td>
                  </tr>
                  <tr className={res.ok_s ? "bg-green-50" : "bg-red-50"}>
                    <td className="border border-border px-3 py-1.5">σ<sub>s</sub> = n·M·(d−y)/I</td>
                    <td className="border border-border px-3 py-1.5 text-center font-mono font-bold">{f(res.sigma_s, 2)}</td>
                    <td className="border border-border px-3 py-1.5 text-center font-mono">{f(res.sig_s_adm, 2)}</td>
                    <td className={`border border-border px-3 py-1.5 text-center font-bold ${res.ok_s ? "text-green-700" : "text-red-700"}`}>{res.ok_s ? "✔ OK" : "✗ NON"}</td>
                  </tr>
                </tbody>
              </table>
              <div className={`rounded-lg px-3 py-2 text-sm font-bold ${res.ok_bc && res.ok_s ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
                {res.ok_bc && res.ok_s ? "✔ Section vérifiée à l'ELS" : "✗ Section non vérifiée — augmenter les armatures"}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">4. Vérification à l'ELS</h3>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
        <strong>Principe :</strong> M<sub>ser</sub> = M<sub>ELU</sub> × (G+Q)/P<sub>u</sub> = M<sub>ELU</sub> × {f(serRatio, 3)} &nbsp;|&nbsp;
        σ<sub>bc</sub> ≤ {0.6 * FC28} bars &nbsp;|&nbsp; n = {N_EQ}
      </div>

      <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
        <p>b<sub>eff</sub> = {bEff} cm &nbsp;|&nbsp; b₀ = {b0} cm &nbsp;|&nbsp; d = {f(d, 1)} cm &nbsp;|&nbsp; f<sub>e</sub> = {fe_MPa} MPa</p>
        <p>G = {f(G, 3)} kN/ml &nbsp;|&nbsp; Q = {f(Q, 3)} kN/ml &nbsp;|&nbsp; P<sub>u</sub> = {f(Pu, 3)} kN/ml</p>
      </div>

      {/* Type barre */}
      <div>
        <p className="text-sm font-semibold mb-2">Type de barre :</p>
        <div className="space-y-2">
          {BARRES.map(b => (
            <label key={b.key} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${barreType === b.key ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="barre" checked={barreType === b.key} onChange={() => setBarreType(b.key)} className="accent-primary" />
              <span className="text-sm font-medium">{b.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Type fissuration */}
      <div>
        <p className="text-sm font-semibold mb-2">Nature de la fissuration :</p>
        <div className="flex gap-2 flex-wrap">
          {TYPE_FISS.map(ft => (
            <button key={ft.key} onClick={() => setTypeFiss(ft.key)}
              className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${typeFiss === ft.key ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>
              {ft.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vérification par section */}
      {moments.length === 0 ? (
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 text-sm text-orange-800">
          Effectuez d'abord l'étape de dimensionnement pour obtenir les moments.
        </div>
      ) : (
        <div className="space-y-4">
          <p className="font-bold text-sm">Vérification par travée et par appui :</p>
          {moments.map((m, i) => (
            <div key={i} className="space-y-3">
              {renderELS(m.Mt, bEff, `t${i + 1}`, `Travée T${m.travee} — en travée (b = ${bEff} cm)`, "blue")}
              {Math.abs(m.Ma_g || 0) > 0.01 && renderELS(Math.abs(m.Ma_g), b0, `ag${i}`, `Appui gauche de T${m.travee} (b = ${b0} cm)`, "orange")}
              {i === moments.length - 1 && Math.abs(m.Ma_d || 0) > 0.01 &&
                renderELS(Math.abs(m.Ma_d), b0, `ad${i}`, `Appui droit de T${m.travee} (b = ${b0} cm)`, "orange")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}