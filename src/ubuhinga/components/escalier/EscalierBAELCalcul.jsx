import { useState, useEffect } from "react";

const HA_DIAMS = [8, 10, 12, 14];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);
const FBC = 141.67;

const REVETEMENTS_ESC = [
  { nom: "Chape mortier 5cm", v: 1.08 },
  { nom: "Carreaux céramiques", v: 0.5 },
  { nom: "Marbre", v: 0.6 },
  { nom: "Terrazzo", v: 0.6 },
  { nom: "Résine / PVC", v: 0.05 },
];

const EXPLOITATIONS = [
  { nom: "Escalier d'habitation", v: 2.5 },
  { nom: "Escalier de bureau", v: 3.5 },
  { nom: "Escalier ERP (établissement recevant du public)", v: 5.0 },
  { nom: "Escalier de service", v: 1.5 },
];

const EMMARCHEMENTS = [
  { v: 90, label: "90 cm (minimum habitation)" },
  { v: 100, label: "100 cm" },
  { v: 110, label: "110 cm" },
  { v: 120, label: "120 cm" },
  { v: 140, label: "140 cm" },
];

const TYPE_ESCALIER = ["Droit", "Balancé", "Courbe / Escargot", "Hélicoïdal (Colimaçon)"];

function choixAciers(Ast) {
  const res = [];
  for (let n = 3; n <= 10; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.6) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 3);
}

export default function EscalierBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree?.escalier || {};

  const [hauteurEtage, setHauteurEtage] = useState(saved.hauteurEtage || "340"); // cm
  const [largeurPalier, setLargeurPalier] = useState(saved.largeurPalier || "100");
  const [longueurPaillasse, setLongueurPaillasse] = useState(saved.longueurPaillasse || "");
  const [typeEscalier, setTypeEscalier] = useState(saved.typeEscalier || 0);
  const [emmarchement, setEmmarchement] = useState(saved.emmarchement || 90);
  const [hContremarche, setHContremarche] = useState(saved.hContremarche || "17"); // cm
  const [revs, setRevs] = useState(saved.revs || []);
  const [expIdx, setExpIdx] = useState(saved.expIdx || []);
  const [ht_paillasse, setHtPaillasse] = useState(saved.ht_paillasse || "");
  const [acierIdx, setAcierIdx] = useState(saved.acierIdx || 0);
  const [feIdx, setFeIdx] = useState(saved.feIdx || 0);

  const FES = [{ nom: "FeE400", fe: 400 }, { nom: "FeE500", fe: 500 }];

  const hE = parseFloat(hauteurEtage) || 0;
  const lPal = parseFloat(largeurPalier) || 0;
  const lPaill = parseFloat(longueurPaillasse) || 0;
  const hCM = parseFloat(hContremarche) || 17;
  const hPaill = parseFloat(ht_paillasse) || 0;
  const em = parseFloat(emmarchement) || 90;

  // Nombre de contremarches
  const nCM_approx = hE > 0 && hCM > 0 ? Math.round(hE / hCM) : 0;
  const h_reel = hE > 0 && nCM_approx > 0 ? hE / nCM_approx : 0;
  // Formule Blondel
  const giron = 62 - 2 * h_reel;
  const blondel = 2 * h_reel + giron;
  const blondelOk = blondel >= 59 && blondel <= 66;

  // Rapport α
  const alpha = lPaill > 0 && hE > 0 ? lPaill / hE : 0;
  const unDirectional = alpha < 0.4;

  // Charges
  const fe = FES[feIdx].fe;
  const sigmaS = (fe * 10) / 1.15;
  const poidsPaillasse = hPaill > 0 ? (1.0 * (hPaill / 100) * 25) : 0;
  const poidsMarches = hPaill > 0 ? (1.0 * (h_reel / 100 / 2) * 25) : 0;
  const sommeRev = revs.reduce((s, i) => s + (REVETEMENTS_ESC[i]?.v || 0), 0);
  const G = poidsPaillasse + poidsMarches + sommeRev;
  const Q_m2 = expIdx.reduce((s, i) => s + (EXPLOITATIONS[i]?.v || 0), 0);
  const Q = Q_m2 * 1.0;
  const Pu = 1.35 * G + 1.5 * Q;

  // Portée de calcul (paillasse + demi paliers)
  const L_calc = (lPaill + lPal) / 100; // m
  const M0 = Pu * L_calc * L_calc / 8;
  const Mut = 0.85 * M0;
  const Muap = 0.5 * M0;

  // Armatures
  const d = hPaill > 0 ? 0.9 * hPaill : 0;
  const calcArm = (M_kNm) => {
    if (!M_kNm || !d || !hPaill) return null;
    const Mu = M_kNm * 10000;
    const mu = Mu / (100 * d * d * FBC);
    const pivot = mu <= 0.186 ? "A" : "B";
    const alfa = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu)));
    const zb = d * (1 - 0.4 * alfa);
    const Ast = Mu / (zb * sigmaS);
    const Amin = 0.23 * (6 + 0.06 * 250) * 100 * d / (fe * 10);
    return { Mu, mu, pivot, alfa, zb, Ast: Math.max(Ast, Amin), Amin };
  };

  const resTrav = calcArm(Mut);
  const resApp = calcArm(Muap);
  const Ast_rep = resTrav ? resTrav.Ast / 4 : 0; // armatures de répartition
  const st_x = Math.min(3 * hPaill, 33); // espacement

  // Effort tranchant
  const Vmax = Pu * L_calc / 2;
  const ftj = 6 + 0.06 * 250;
  const tau = d > 0 ? (Vmax * 100) / (100 * d) : 0;
  const tau_adm = 0.3 * ftj;

  const save = () => onSave("escalier", {
    hauteurEtage, largeurPalier, longueurPaillasse, typeEscalier, emmarchement,
    hContremarche, revs, expIdx, ht_paillasse, acierIdx, feIdx
  });

  useEffect(() => { save(); }, [hauteurEtage, largeurPalier, longueurPaillasse, typeEscalier, emmarchement, hContremarche, revs, expIdx, ht_paillasse, acierIdx, feIdx]);

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(d) : "—");

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">Calcul de l'Escalier — BAEL</h3>

      {/* Type d'escalier */}
      <div>
        <p className="text-sm font-semibold mb-2">Type d'escalier :</p>
        <div className="flex gap-2 flex-wrap">
          {TYPE_ESCALIER.map((t, i) => (
            <button key={i} onClick={() => setTypeEscalier(i)}
              className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${typeEscalier === i ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{t}</button>
          ))}
        </div>
      </div>

      {/* Géométrie */}
      <div className="grid grid-cols-2 gap-4">
        {[
          ["Hauteur d'étage (cm)", hauteurEtage, setHauteurEtage, "340"],
          ["Longueur paillasse (cm)", longueurPaillasse, setLongueurPaillasse, ""],
          ["Largeur du palier (cm)", largeurPalier, setLargeurPalier, "100"],
          ["Hauteur contremarche h' (cm)", hContremarche, setHContremarche, "17"],
        ].map(([label, val, set, ph]) => (
          <div key={label}>
            <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
            <input type="number" value={val} onChange={e => set(e.target.value)} placeholder={ph}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        ))}
      </div>

      {/* Emmarchement */}
      <div>
        <p className="text-sm font-semibold mb-2">Emmarchement :</p>
        <div className="flex gap-2 flex-wrap">
          {EMMARCHEMENTS.map(e => (
            <button key={e.v} onClick={() => setEmmarchement(e.v)}
              className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${emmarchement === e.v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{e.label}</button>
          ))}
        </div>
      </div>

      {/* Contremarches & Blondel */}
      {hE > 0 && hCM > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>Nombre de contremarches = {hE}/{hCM} ≈ <strong>{nCM_approx}</strong></p>
          <p>h' réel = {hE}/{nCM_approx} = <strong>{f(h_reel, 2)} cm</strong></p>
          <p>Giron g = 62 − 2h' = 62 − {f(2 * h_reel, 1)} = <strong>{f(giron, 1)} cm</strong> (25–31 cm)</p>
          <p className={`font-bold ${blondelOk ? "text-green-700" : "text-red-700"}`}>
            Blondel : 2h' + g = {f(blondel, 1)} cm &nbsp; {blondelOk ? "✔ OK (59–66 cm)" : "✗ Hors norme"}
          </p>
          <p>Emmarchement : {emmarchement} cm {emmarchement >= 90 ? "✔" : "✗ < 90 cm"}</p>
        </div>
      )}

      {/* Rapport α */}
      {lPaill > 0 && hE > 0 && (
        <div className={`rounded-xl px-4 py-3 border text-sm font-semibold ${unDirectional ? "bg-blue-50 border-blue-200 text-blue-800" : "bg-orange-50 border-orange-200 text-orange-800"}`}>
          α = {f(lPaill, 0)}/{f(hE, 0)} = {f(alpha, 3)} {unDirectional ? "< 0,40 → Paillasse porte dans une direction (calcul dalle 1 sens)" : "≥ 0,40 → Calcul 2 sens"}
        </div>
      )}

      {/* Épaisseur paillasse */}
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Épaisseur de la paillasse h<sub>t</sub> (cm)</label>
        <select value={ht_paillasse} onChange={e => setHtPaillasse(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="">-- Choisir --</option>
          {[10, 12, 13, 15, 16, 18, 20].map(v => <option key={v} value={v}>{v} cm</option>)}
        </select>
        {ht_paillasse && <p className="text-xs text-muted-foreground mt-1">d = 0,9h = <strong>{f(0.9 * parseFloat(ht_paillasse), 1)} cm</strong></p>}
      </div>

      {/* Revêtements */}
      <div>
        <p className="font-semibold text-sm mb-2">Revêtements :</p>
        <div className="flex flex-wrap gap-2">
          {REVETEMENTS_ESC.map((r, i) => (
            <label key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-all ${revs.includes(i) ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="checkbox" checked={revs.includes(i)} onChange={() => setRevs(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])} className="w-3 h-3 accent-primary" />
              {r.nom} ({r.v} kN/m²)
            </label>
          ))}
        </div>
      </div>

      {/* Exploitation */}
      <div>
        <p className="font-semibold text-sm mb-2">Charges d'exploitation :</p>
        <div className="flex flex-wrap gap-2">
          {EXPLOITATIONS.map((e, i) => (
            <label key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-all ${expIdx.includes(i) ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="checkbox" checked={expIdx.includes(i)} onChange={() => setExpIdx(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])} className="w-3 h-3 accent-primary" />
              {e.nom} ({e.v})
            </label>
          ))}
        </div>
      </div>

      {/* Acier */}
      <div className="flex gap-2">
        {FES.map((a, i) => (
          <button key={i} onClick={() => setFeIdx(i)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${feIdx === i ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{a.nom}</button>
        ))}
      </div>

      {/* Charges */}
      {hPaill > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>Poids paillasse = 1 × {f(hPaill / 100, 2)} × 25 = <strong>{f(poidsPaillasse, 3)} kN/m</strong></p>
          <p>Poids marches = 1 × {f(h_reel / 100 / 2, 3)} × 25 = <strong>{f(poidsMarches, 3)} kN/m</strong></p>
          {sommeRev > 0 && <p>Revêtements = <strong>{f(sommeRev, 3)} kN/m</strong></p>}
          <p className="border-t pt-1">G = <strong>{f(G, 3)} kN/m</strong> &nbsp;|&nbsp; Q = <strong>{f(Q, 3)} kN/m</strong></p>
          <p className="text-primary font-bold">P<sub>u</sub> = 1,35G + 1,5Q = <strong>{f(Pu, 3)} kN/m</strong></p>
          <p>L<sub>calc</sub> = ({f(lPaill)} + {f(lPal)})/100 = <strong>{f(L_calc, 3)} m</strong></p>
          <p>M₀ = P<sub>u</sub>L²/8 = <strong>{f(M0, 3)} kN.m</strong></p>
          <p>M<sub>t</sub> = 0,85 M₀ = <strong>{f(Mut, 3)} kN.m</strong> &nbsp;|&nbsp; M<sub>ap</sub> = 0,5 M₀ = <strong>{f(Muap, 3)} kN.m</strong></p>
        </div>
      )}

      {/* Résultats armatures */}
      {resTrav && (
        <div className="space-y-4">
          {[
            { res: resTrav, label: "En travée", M: Mut, color: "green" },
            { res: resApp, label: "Aux appuis", M: Muap, color: "orange" },
          ].filter(x => x.res).map(({ res, label, M, color }) => (
            <div key={label} className="border border-border rounded-xl overflow-hidden">
              <div className={`bg-${color}-50 px-4 py-2 font-semibold text-sm text-${color}-800`}>{label} — M = {f(M, 3)} kN.m</div>
              <div className="p-4">
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    <tr className="bg-secondary/20"><td className="border border-border px-3 py-2">μ</td><td className="border border-border px-3 py-2 font-mono text-right">{f(res.mu, 4)} → <span className="font-bold text-primary">Pivot {res.pivot}</span></td></tr>
                    <tr><td className="border border-border px-3 py-2">α</td><td className="border border-border px-3 py-2 font-mono text-right">{f(res.alfa, 4)}</td></tr>
                    <tr><td className="border border-border px-3 py-2">z<sub>b</sub> = d(1−0,4α)</td><td className="border border-border px-3 py-2 font-mono text-right">{f(res.zb, 2)} cm</td></tr>
                    <tr className="bg-primary/5"><td className="border border-border px-3 py-2 font-bold text-primary">A<sub>st</sub></td><td className="border border-border px-3 py-2 font-mono text-right font-bold text-primary text-base">{f(res.Ast, 3)} cm²/m</td></tr>
                  </tbody>
                </table>
                <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 grid grid-cols-2 gap-2">
                  {choixAciers(res.Ast).map((c, j) => (
                    <div key={j} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                      <p className="font-bold text-green-700">{c.n} HA{c.diam}/m</p>
                      <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* Armatures de répartition */}
          {Ast_rep > 0 && (
            <div className="bg-secondary/30 rounded-lg px-4 py-3 text-sm font-mono">
              A<sub>répartition</sub> = A<sub>st</sub>/4 = {f(Ast_rep, 3)} cm²/m &nbsp;|&nbsp; st ≤ {f(st_x, 0)} cm
            </div>
          )}

          {/* Effort tranchant */}
          <div className={`rounded-xl px-4 py-3 border text-sm font-mono ${tau <= tau_adm ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
            V<sub>max</sub> = {f(Vmax, 2)} kN &nbsp;|&nbsp; τ<sub>u</sub> = {f(tau, 3)} bars &nbsp;|&nbsp; τ<sub>adm</sub> = {f(tau_adm, 2)} bars
            <span className={`ml-2 font-bold ${tau <= tau_adm ? "text-green-700" : "text-red-700"}`}>
              {tau <= tau_adm ? "✔ Pas d'armatures d'âme" : "✗ Armatures d'âme requises"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}