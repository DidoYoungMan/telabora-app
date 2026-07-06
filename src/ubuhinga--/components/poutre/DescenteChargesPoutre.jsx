import { useState, useEffect } from "react";

const REVETEMENTS = [
  { nom: "Carreaux céramiques", v: 0.5 },
  { nom: "Marbre", v: 0.6 },
  { nom: "Mortier de ciment (ép.3cm)", v: 0.6 },
  { nom: "Terrazzo", v: 0.6 },
  { nom: "Parquet", v: 0.15 },
  { nom: "Moquette", v: 0.05 },
  { nom: "Étanchéité multicouche", v: 0.20 },
  { nom: "Gravillons", v: 1.0 },
  { nom: "Faux plancher / dalle technique", v: 0.50 },
  { nom: "Chape en mortier (ép.5cm)", v: 1.08 },
];

const CLOISONS = [
  { nom: "Cloisons légères (forfait)", v: 0.75 },
  { nom: "Cloisons maçonnées 10cm", v: 1.0 },
  { nom: "Cloisons maçonnées 20cm", v: 1.8 },
];

const EXPLOITATIONS = [
  { nom: "Logements / Chambres", v: 1.5 },
  { nom: "Bureaux", v: 2.5 },
  { nom: "Bureaux paysagers (open space)", v: 3.5 },
  { nom: "Salles de réunion", v: 2.5 },
  { nom: "Salles d'exposition", v: 3.5 },
  { nom: "Lieux de culte / réunions debout", v: 5.0 },
  { nom: "Restaurants, cafés (<100 places)", v: 2.5 },
  { nom: "Restaurants (>100 places)", v: 4.0 },
  { nom: "Circulations intérieures", v: 2.5 },
  { nom: "Escaliers et halls", v: 2.5 },
  { nom: "Garages / parkings voitures légères", v: 2.5 },
  { nom: "Balcons", v: 3.5 },
  { nom: "Balcons recevant du public", v: 6.0 },
  { nom: "Zones de dépôts", v: 3.5 },
  { nom: "Salles de classe", v: 2.5 },
  { nom: "Amphithéâtres", v: 3.5 },
  { nom: "Bibliothèques", v: 4.0 },
  { nom: "Tribunes / gradins debout", v: 6.0 },
  { nom: "Toiture-terrasse accessible", v: 1.5 },
  { nom: "Toiture-terrasse inaccessible", v: 1.0 },
];

const TYPE_BAT = [
  { nom: "Bâtiment courant (1,35G + 1,5Q)", cg: 1.35, cq: 1.5 },
  { nom: "Ouvrage d'art (1,5G + 1,65Q)", cg: 1.5, cq: 1.65 },
];

function checkForfaitaire(nTravees, spans, G, Q) {
  if (nTravees < 2) return { ok: false, reason: "Poutre isostatique (1 travée) : calcul direct M₀ = PL²/8", methode: "isostatique" };
  const Ls = spans.map(s => parseFloat(s.L) || 0).filter(l => l > 0);
  if (Ls.length < 2) return { ok: false, reason: "Renseignez toutes les portées", methode: "?" };
  const Lmin = Math.min(...Ls), Lmax = Math.max(...Ls);
  const Pu_approx = 1.35 * G + 1.5 * Q;
  const qCheck = Q <= Math.max(2 * G, 5); // 500 kgf/m² = 5 kN/m²
  const ratioCheck = Lmax / Lmin <= 1.25;
  if (!qCheck) return { ok: false, reason: `q > max(2G, 5kN/m²) → Méthode de Caquot obligatoire`, methode: "caquot" };
  if (!ratioCheck) return { ok: false, reason: `Lmax/Lmin = ${(Lmax/Lmin).toFixed(2)} > 1,25 → Méthode de Caquot`, methode: "caquot" };
  return { ok: true, reason: `✔ q ≤ max(2G, 5kN/m²) ET 0,8 ≤ Li/Li+1 ≤ 1,25 → Méthode forfaitaire applicable`, methode: "forfaitaire" };
}

export default function DescenteChargesPoutre({ data, nTravees, spans, predim, onChange }) {
  const [revs, setRevs] = useState(data?.revs || []);
  const [cloisons, setCloisons] = useState(data?.cloisons || []);
  const [exps, setExps] = useState(data?.exps || []);
  const [typeBat, setTypeBat] = useState(data?.typeBat || 0);
  // Distances entre poutres
  const [d1, setD1] = useState(data?.d1 || ""); // dist gauche (m)
  const [d2, setD2] = useState(data?.d2 || ""); // dist droite (m)
  // Mur
  const [hasMur, setHasMur] = useState(data?.hasMur || false);
  const [murEp, setMurEp] = useState(data?.murEp || "0.2");
  const [murH, setMurH] = useState(data?.murH || "3.0");
  const [murPV, setMurPV] = useState(data?.murPV || "19");

  const h = parseFloat(predim?.hSelected) || 0;
  const hf = parseFloat(predim?.dalle_h) || 12;
  const b0 = parseFloat(predim?.b0) || 0;
  const Lmax = Math.max(...(spans || []).map(s => parseFloat(s.L) / 100 || 0), 1);

  // Distances en cm → conversion en m
  const d1m = (parseFloat(d1) || 0) / 100;
  const d2m = (parseFloat(d2) || 0) / 100;
  // Surface tributaire exacte (trapèze à 45°) : S = w × (L - w/2)
  const w = d1m / 2 + d2m / 2; // largeur tributaire totale (m)
  const surface = w > 0 ? (Lmax >= w ? w * (Lmax - w / 2) : Lmax * Lmax / 2) : 0;

  // Poids propre dalle (kN/ml)
  const dalleM = hf / 100;
  const poidsDalle = dalleM * 25 * (d1m / 2 + d2m / 2);

  // Retombée
  const retombeeH = Math.max(0, h - hf) / 100;
  const poidsRetombee = retombeeH * (b0 / 100) * 25;

  // Mur
  const poidsMur = hasMur ? (parseFloat(murEp) * parseFloat(murH) * parseFloat(murPV)) : 0;

  // Revêtements
  const sommeRev = revs.reduce((s, i) => s + (REVETEMENTS[i]?.v || 0), 0);
  const poidsRev = sommeRev * (d1m / 2 + d2m / 2);

  // Cloisons
  const sommeCloisons = cloisons.reduce((s, i) => s + (CLOISONS[i]?.v || 0), 0);
  const poidsCloisons = sommeCloisons * (d1m / 2 + d2m / 2);

  const G = poidsDalle + poidsRetombee + poidsMur + poidsRev + poidsCloisons;
  const sommeExp = exps.reduce((s, i) => s + (EXPLOITATIONS[i]?.v || 0), 0);
  const Q = sommeExp * (d1m / 2 + d2m / 2);

  const bat = TYPE_BAT[typeBat];
  const Pu = bat.cg * G + bat.cq * Q;
  const Ps = G + Q;

  const check = checkForfaitaire(nTravees, spans, G, Q);

  useEffect(() => {
    onChange({ revs, cloisons, exps, typeBat, d1, d2, hasMur, murEp, murH, murPV, G, Q, Pu, Ps, methode: check.methode, surface });
  }, [revs, cloisons, exps, typeBat, d1, d2, hasMur, murEp, murH, murPV]);

  const f = (n, d = 3) => (isNaN(n) || n === undefined ? "—" : n.toFixed(d));

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        2. Descente des Charges
      </h3>

      {/* Distances entre poutres */}
      <div>
        <p className="text-sm font-semibold mb-2">Surface tributaire (distances entre poutres adjacentes) :</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Distance inter-axe gauche d₁ (cm)</label>
            <input type="number" value={d1} onChange={e => setD1(e.target.value)} placeholder="ex: 300"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Distance inter-axe droite d₂ (cm)</label>
            <input type="number" value={d2} onChange={e => setD2(e.target.value)} placeholder="ex: 300"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>
        {surface > 0 && (
          <div className="mt-2 bg-secondary/40 rounded-lg px-4 py-2 text-sm font-mono space-y-0.5">
            <p>w = d₁/2 + d₂/2 = {f(d1m/2,2)} + {f(d2m/2,2)} = <strong>{f(w,2)} m</strong></p>
            <p>S = w × (L − w/2) = {f(w,2)} × ({f(Lmax,2)} − {f(w/2,2)}) = <strong className="text-primary">{f(surface, 3)} m²</strong></p>
          </div>
        )}
      </div>

      {/* Épaisseur dalle (depuis prédimensionnement) */}
      {hf > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm">
          <span className="font-semibold text-blue-800">Épaisseur dalle (prédim) :</span>
          <span className="ml-2 font-mono text-blue-900">{hf} cm</span>
        </div>
      )}

      {/* Mur */}
      <div>
        <label className="flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all border-border hover:bg-secondary/30">
          <input type="checkbox" checked={hasMur} onChange={e => setHasMur(e.target.checked)} className="w-4 h-4 accent-primary" />
          <span className="text-sm font-semibold">Ajouter un mur en maçonnerie</span>
        </label>
        {hasMur && (
          <div className="mt-3 grid grid-cols-3 gap-3 pl-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Épaisseur (m)</label>
              <input type="number" value={murEp} onChange={e => setMurEp(e.target.value)} placeholder="0.2"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Hauteur (m)</label>
              <input type="number" value={murH} onChange={e => setMurH(e.target.value)} placeholder="3.0"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Poids vol. (kN/m³)</label>
              <input type="number" value={murPV} onChange={e => setMurPV(e.target.value)} placeholder="19"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            {poidsMur > 0 && (
              <div className="col-span-3 bg-secondary/30 rounded-lg px-3 py-2 text-xs font-mono">
                Mur = {murEp}×{murH}×1×{murPV} = <strong>{f(poidsMur,3)} kN/ml</strong>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Revêtements */}
      <div>
        <p className="font-semibold text-sm mb-2">Revêtements :</p>
        <div className="flex flex-wrap gap-2">
          {REVETEMENTS.map((r, i) => (
            <label key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-all ${
              revs.includes(i) ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"
            }`}>
              <input type="checkbox" checked={revs.includes(i)}
                onChange={() => setRevs(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])}
                className="w-3 h-3 accent-primary" />
              {r.nom} ({r.v} kN/m²)
            </label>
          ))}
        </div>
      </div>

      {/* Cloisons */}
      <div>
        <p className="font-semibold text-sm mb-2">Cloisons :</p>
        <div className="space-y-1">
          {CLOISONS.map((c, i) => (
            <label key={i} className={`flex items-center gap-3 px-3 py-2 rounded-lg border cursor-pointer ${cloisons.includes(i) ? "bg-primary/5 border-primary/30" : "border-border hover:bg-secondary/30"}`}>
              <input type="checkbox" checked={cloisons.includes(i)} onChange={() => setCloisons(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])} className="w-4 h-4 accent-primary" />
              <span className="text-sm">{c.nom}</span>
              <span className="ml-auto text-xs font-mono text-muted-foreground">{c.v} kN/m²</span>
            </label>
          ))}
        </div>
      </div>

      {/* Exploitation */}
      <div>
        <p className="font-semibold text-sm mb-2">Charges d'exploitation :</p>
        <div className="flex flex-wrap gap-2">
          {EXPLOITATIONS.map((e, i) => (
            <label key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-all ${
              exps.includes(i) ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"
            }`}>
              <input type="checkbox" checked={exps.includes(i)}
                onChange={() => setExps(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])}
                className="w-3 h-3 accent-primary" />
              {e.nom} ({e.v})
            </label>
          ))}
        </div>
      </div>

      {/* Type ouvrage */}
      <div>
        <p className="font-semibold text-sm mb-2">Type d'ouvrage :</p>
        <div className="flex flex-col gap-2">
          {TYPE_BAT.map((t, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer ${typeBat === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="typeBat" checked={typeBat === i} onChange={() => setTypeBat(i)} className="accent-primary" />
              <span className="text-sm font-medium">{t.nom}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Conditions méthode */}
      <div className={`rounded-xl px-4 py-3 border text-sm font-semibold ${check.ok ? "bg-green-50 border-green-200 text-green-800" : "bg-orange-50 border-orange-200 text-orange-800"}`}>
        {check.reason}
      </div>

      {/* Récap */}
      <div className="bg-primary/10 border border-primary/20 rounded-xl px-5 py-4 space-y-2 text-sm">
        <p className="font-bold">Récapitulatif (par ml de poutre) :</p>
        <div className="font-mono space-y-1">
          <p>Dalle = <strong>{f(poidsDalle)}</strong> kN/ml</p>
          {retombeeH > 0 && <p>Retombée = <strong>{f(poidsRetombee)}</strong> kN/ml</p>}
          {hasMur && <p>Mur = <strong>{f(poidsMur)}</strong> kN/ml</p>}
          {sommeRev > 0 && <p>Revêtements = {f(sommeRev)} × {f(d1m/2+d2m/2,2)} = <strong>{f(poidsRev)}</strong> kN/ml</p>}
          {sommeCloisons > 0 && <p>Cloisons = <strong>{f(poidsCloisons)}</strong> kN/ml</p>}
          <p className="border-t border-primary/20 pt-1">G = <strong>{f(G)}</strong> kN/ml</p>
          <p>Q = {f(sommeExp)} × {f(d1m/2+d2m/2,2)} = <strong>{f(Q)}</strong> kN/ml</p>
          <p>P<sub>s</sub> = G + Q = <strong>{f(Ps)}</strong> kN/ml</p>
          <p className="text-primary font-bold text-base">P<sub>u</sub> = {bat.cg}G + {bat.cq}Q = <strong>{f(Pu)}</strong> kN/ml</p>
        </div>
        <p className="text-xs text-muted-foreground">Méthode : <strong>{check.methode === "forfaitaire" ? "Forfaitaire BAEL" : check.methode === "caquot" ? "Caquot" : "Isostatique"}</strong></p>
      </div>
    </div>
  );
}