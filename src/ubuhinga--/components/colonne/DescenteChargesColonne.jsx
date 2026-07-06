import { useState, useEffect } from "react";

const EXPLOITATIONS = [
  { nom: "Logements / Chambres", v: 1.5 },
  { nom: "Bureaux", v: 2.5 },
  { nom: "Bureaux paysagers", v: 3.5 },
  { nom: "Salles de réunion", v: 2.5 },
  { nom: "Lieux de culte / debout", v: 5.0 },
  { nom: "Restaurants", v: 2.5 },
  { nom: "Circulations", v: 2.5 },
  { nom: "Garages", v: 2.5 },
  { nom: "Balcons", v: 3.5 },
  { nom: "Zones de dépôts", v: 3.5 },
  { nom: "Toiture terrasse accessible", v: 1.5 },
  { nom: "Toiture terrasse inaccessible", v: 1.0 },
];

function degressionCoef(rang, nTotal) {
  if (nTotal <= 4) return 1.0;
  return Math.max((2 + nTotal - rang) / (2 * nTotal), 0.5);
}

// Nom automatique selon position (du haut vers le bas)
function nomNiveau(i, n) {
  if (i === 0) return n === 1 ? "Rez-de-Chaussée" : `Dernier étage (N${n > 1 ? "+" + (n - 1) : ""})`;
  if (i === n - 1) return "Rez-de-Chaussée";
  return `Niveau ${n - 1 - i}`;
}

function defaultNiveau(i, n) {
  return {
    nom: nomNiveau(i, n),
    // Dalle
    dalle_ep: "", dalle_rev: "",
    // Poutre (1 poutre principale)
    poutre_b: "", poutre_h: "", poutre_L: "",
    // Mur maçonnerie
    mur_ep: "", mur_H: "", mur_L: "", mur_pv: "19",
    // Colonne (poids propre de la colonne de ce niveau)
    col_a: "", col_b: "", col_H: "3.0",
    // Exploitation
    exp_idx: [],
    // Hauteur libre du niveau
    L0: "3.0",
    // Champ G libre (optionnel, en supplément)
    G_extra: "",
  };
}

function calcNiveauG(niv, S) {
  const s = parseFloat(S) || 0;
  // Dalle
  const ep = parseFloat(niv.dalle_ep) / 100 || 0;
  const G_dalle = ep * 25 * s; // kN
  const G_rev = (parseFloat(niv.dalle_rev) || 0) * s;

  // Poutre
  const pb = parseFloat(niv.poutre_b) / 100 || 0;
  const ph = parseFloat(niv.poutre_h) / 100 || 0;
  const pL = parseFloat(niv.poutre_L) || 0;
  const G_poutre = pb * ph * pL * 25;

  // Mur
  const mEp = parseFloat(niv.mur_ep) || 0;
  const mH = parseFloat(niv.mur_H) || 0;
  const mL = parseFloat(niv.mur_L) || 0;
  const mPV = parseFloat(niv.mur_pv) || 19;
  const G_mur = mEp * mH * mL * mPV / 1000; // kN (mEp en m si donné en m)

  // Colonne propre
  const ca = parseFloat(niv.col_a) / 100 || 0;
  const cb = parseFloat(niv.col_b) / 100 || 0;
  const cH = parseFloat(niv.col_H) || 3.0;
  const G_col = ca * cb * cH * 25;

  // Extra
  const G_extra = parseFloat(niv.G_extra) || 0;

  const Gtot = G_dalle + G_rev + G_poutre + G_mur + G_col + G_extra;
  return { G_dalle, G_rev, G_poutre, G_mur, G_col, G_extra, Gtot };
}

export default function DescenteChargesColonne({ data, predim, onChange }) {
  const niveauxNum = parseInt(predim?.niveauxNum) || 2;
  const S = parseFloat(predim?.S) || 0;
  const [typeBat, setTypeBat] = useState(data?.typeBat || 0);

  const [niveaux, setNiveaux] = useState(() => {
    if (data?.niveaux?.length === niveauxNum) return data.niveaux;
    return Array.from({ length: niveauxNum }, (_, i) => defaultNiveau(i, niveauxNum));
  });

  useEffect(() => {
    if (niveaux.length !== niveauxNum) {
      setNiveaux(Array.from({ length: niveauxNum }, (_, i) => niveaux[i] || defaultNiveau(i, niveauxNum)));
    }
  }, [niveauxNum]);

  const updateNiveau = (i, field, val) => {
    setNiveaux(prev => prev.map((n, idx) => idx === i ? { ...n, [field]: val } : n));
  };

  const cg = typeBat === 0 ? 1.35 : 1.5;
  const cq = typeBat === 0 ? 1.5 : 1.65;

  const resultats = niveaux.map((niv, i) => {
    const { Gtot, ...gDetails } = calcNiveauG(niv, S);
    const Q_m2 = niv.exp_idx.reduce((s, j) => s + (EXPLOITATIONS[j]?.v || 0), 0);
    const Q = Q_m2 * S;
    const rang = i + 1; // rang depuis le haut
    const coef = degressionCoef(rang, niveauxNum);
    const P = cg * Gtot + cq * Q * coef;
    return { Gtot, Q, Q_m2, P, coef, ...gDetails };
  });

  let cumul = 0;
  const cumulatif = resultats.map(r => { cumul += r.P; return +cumul.toFixed(3); });

  useEffect(() => {
    onChange({ niveaux, typeBat, resultats, cumulatif, Pu_total: cumulatif[cumulatif.length - 1] || 0 });
  }, [niveaux, typeBat]);

  const f = (n, d = 2) => (n !== undefined && !isNaN(n) ? Number(n).toFixed(d) : "—");

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        2. Descente des Charges — du Dernier Étage au RDC
      </h3>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
        Les niveaux sont ordonnés <strong>du dernier étage (haut) vers le rez-de-chaussée (bas)</strong>. La descente est cumulative.
        {niveauxNum > 4 && <span> &nbsp;|&nbsp; <strong>Loi de dégression NF P 06-001</strong> appliquée.</span>}
      </div>

      <div>
        <label className="flex items-center gap-3 px-4 py-2 border border-border rounded-xl mb-3 text-sm">
          <span className="font-semibold">Combinaison :</span>
          <select value={typeBat} onChange={e => setTypeBat(parseInt(e.target.value))}
            className="ml-2 border border-border rounded px-2 py-1 bg-background text-sm">
            <option value={0}>1,35G + 1,5Q (bâtiment courant)</option>
            <option value={1}>1,5G + 1,65Q (ouvrage d'art)</option>
          </select>
        </label>
      </div>

      {niveaux.map((niv, i) => {
        const res = resultats[i];
        return (
          <div key={i} className="border border-border rounded-xl overflow-hidden">
            <div className="bg-primary/10 px-4 py-2.5 font-semibold text-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">{i + 1}</span>
                <input value={niv.nom} onChange={e => updateNiveau(i, "nom", e.target.value)}
                  className="bg-transparent border-b border-primary/30 text-sm font-bold focus:outline-none w-48 py-0.5" />
              </div>
              {niveauxNum > 4 && <span className="text-xs text-muted-foreground">ψ = {f(res?.coef, 2)}</span>}
            </div>

            <div className="p-4 space-y-4">
              {/* DALLE */}
              <div className="bg-secondary/20 rounded-lg p-3 space-y-2">
                <p className="text-xs font-bold text-foreground uppercase tracking-wide">🟫 Dalle</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Épaisseur dalle (cm)</label>
                    <input type="number" value={niv.dalle_ep} onChange={e => updateNiveau(i, "dalle_ep", e.target.value)} placeholder="ex: 15"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Revêtements (kN/m²)</label>
                    <input type="number" value={niv.dalle_rev} onChange={e => updateNiveau(i, "dalle_rev", e.target.value)} placeholder="ex: 1.08"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                </div>
                {niv.dalle_ep && S > 0 && (
                  <p className="text-xs font-mono text-primary">
                    G_dalle = {f(parseFloat(niv.dalle_ep)/100,3)}×25×{S} = <strong>{f(res?.G_dalle)} kN</strong>
                    {niv.dalle_rev ? ` | G_rev = ${f(res?.G_rev)} kN` : ""}
                  </p>
                )}
              </div>

              {/* POUTRES */}
              <div className="bg-secondary/20 rounded-lg p-3 space-y-2">
                <p className="text-xs font-bold text-foreground uppercase tracking-wide">🔩 Poutre principale</p>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">b₀ (cm)</label>
                    <input type="number" value={niv.poutre_b} onChange={e => updateNiveau(i, "poutre_b", e.target.value)} placeholder="ex: 20"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">h (cm)</label>
                    <input type="number" value={niv.poutre_h} onChange={e => updateNiveau(i, "poutre_h", e.target.value)} placeholder="ex: 40"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Longueur (m)</label>
                    <input type="number" value={niv.poutre_L} onChange={e => updateNiveau(i, "poutre_L", e.target.value)} placeholder="ex: 4.5"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                </div>
                {niv.poutre_b && niv.poutre_h && niv.poutre_L && (
                  <p className="text-xs font-mono text-primary">
                    G_poutre = {f(parseFloat(niv.poutre_b)/100,2)}×{f(parseFloat(niv.poutre_h)/100,2)}×{niv.poutre_L}×25 = <strong>{f(res?.G_poutre)} kN</strong>
                  </p>
                )}
              </div>

              {/* MUR */}
              <div className="bg-secondary/20 rounded-lg p-3 space-y-2">
                <p className="text-xs font-bold text-foreground uppercase tracking-wide">🧱 Mur maçonnerie</p>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    ["Épaisseur (m)", "mur_ep", "0.2"],
                    ["Hauteur (m)", "mur_H", "3.0"],
                    ["Longueur (m)", "mur_L", "ex: 5"],
                    ["Poids vol. (kN/m³)", "mur_pv", "19"],
                  ].map(([label, field, ph]) => (
                    <div key={field}>
                      <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
                      <input type="number" value={niv[field]} onChange={e => updateNiveau(i, field, e.target.value)} placeholder={ph}
                        className="w-full px-2 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                    </div>
                  ))}
                </div>
                {niv.mur_ep && niv.mur_H && niv.mur_L && (
                  <p className="text-xs font-mono text-primary">
                    G_mur = {niv.mur_ep}×{niv.mur_H}×{niv.mur_L}×{niv.mur_pv}/1000 = <strong>{f(res?.G_mur)} kN</strong>
                  </p>
                )}
              </div>

              {/* COLONNE */}
              <div className="bg-secondary/20 rounded-lg p-3 space-y-2">
                <p className="text-xs font-bold text-foreground uppercase tracking-wide">🏛️ Colonne (poids propre ce niveau)</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ["a (cm)", "col_a", String(predim?.a || "")],
                    ["b (cm)", "col_b", String(predim?.b || "")],
                    ["Hauteur (m)", "col_H", "3.0"],
                  ].map(([label, field, ph]) => (
                    <div key={field}>
                      <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
                      <input type="number" value={niv[field]} onChange={e => updateNiveau(i, field, e.target.value)} placeholder={ph}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                    </div>
                  ))}
                </div>
                {niv.col_a && niv.col_b && (
                  <p className="text-xs font-mono text-primary">
                    G_col = {f(parseFloat(niv.col_a)/100,2)}×{f(parseFloat(niv.col_b)/100,2)}×{niv.col_H}×25 = <strong>{f(res?.G_col)} kN</strong>
                  </p>
                )}
              </div>

              {/* Hauteur du niveau + G extra */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Hauteur libre L₀ (m) — pour flambement</label>
                  <input type="number" value={niv.L0} onChange={e => updateNiveau(i, "L0", e.target.value)} placeholder="3.0"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">G supplémentaire (kN) — autres charges</label>
                  <input type="number" value={niv.G_extra} onChange={e => updateNiveau(i, "G_extra", e.target.value)} placeholder="ex: 0"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
              </div>

              {/* Exploitation */}
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">Charges d'exploitation :</p>
                <div className="flex flex-wrap gap-2">
                  {EXPLOITATIONS.map((e, j) => (
                    <label key={j} className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs cursor-pointer transition-all ${niv.exp_idx?.includes(j) ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
                      <input type="checkbox" checked={niv.exp_idx?.includes(j) || false}
                        onChange={() => updateNiveau(i, "exp_idx", niv.exp_idx?.includes(j) ? niv.exp_idx.filter(x => x !== j) : [...(niv.exp_idx || []), j])}
                        className="w-3 h-3 accent-primary" />
                      {e.nom} ({e.v})
                    </label>
                  ))}
                </div>
              </div>

              {/* Résultat niveau */}
              <div className="bg-primary/10 border border-primary/20 rounded-xl px-4 py-3 text-sm font-mono space-y-1">
                <p>G<sub>total</sub> = dalle+rev+poutre+mur+col+extra = <strong>{f(res?.Gtot)} kN</strong></p>
                <p>Q = {f(res?.Q_m2, 2)} × {S} = <strong>{f(res?.Q)} kN</strong></p>
                <p className="text-primary font-bold">P<sub>i</sub> = {cg}×G + {cq}×ψ×Q = <strong>{f(res?.P)} kN</strong> &nbsp;|&nbsp; ΣP<sub>u</sub> = <strong>{f(cumulatif[i])} kN</strong></p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Récap tableau */}
      <div className="bg-primary/10 border border-primary/20 rounded-xl px-5 py-4">
        <p className="font-bold text-foreground mb-2 text-sm">Tableau récapitulatif — Dernier étage → RDC :</p>
        <table className="w-full border-collapse text-sm">
          <thead><tr className="bg-primary/20">
            <th className="border border-border px-3 py-1.5 text-left">Niveau</th>
            <th className="border border-border px-3 py-1.5 text-center">G (kN)</th>
            <th className="border border-border px-3 py-1.5 text-center">Q (kN)</th>
            <th className="border border-border px-3 py-1.5 text-center">ψ</th>
            <th className="border border-border px-3 py-1.5 text-center">P<sub>i</sub> (kN)</th>
            <th className="border border-border px-3 py-1.5 text-center">ΣP<sub>u</sub> (kN)</th>
          </tr></thead>
          <tbody>
            {niveaux.map((niv, i) => (
              <tr key={i} className={i % 2 === 0 ? "bg-secondary/20" : ""}>
                <td className="border border-border px-3 py-1.5">{niv.nom}</td>
                <td className="border border-border px-3 py-1.5 text-center font-mono">{f(resultats[i]?.Gtot)}</td>
                <td className="border border-border px-3 py-1.5 text-center font-mono">{f(resultats[i]?.Q)}</td>
                <td className="border border-border px-3 py-1.5 text-center">{f(resultats[i]?.coef, 2)}</td>
                <td className="border border-border px-3 py-1.5 text-center font-mono">{f(resultats[i]?.P)}</td>
                <td className="border border-border px-3 py-1.5 text-center font-bold text-primary font-mono">{f(cumulatif[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}