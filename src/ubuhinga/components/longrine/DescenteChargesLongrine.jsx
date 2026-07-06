// Même logique que DescenteChargesPoutre mais sans table en T
import { useState, useEffect } from "react";

const REVETEMENTS = [
  { nom: "Carreaux céramiques", v: 0.5 }, { nom: "Marbre", v: 0.6 },
  { nom: "Mortier de ciment", v: 0.6 }, { nom: "Terrazzo", v: 0.6 },
  { nom: "Parquet", v: 0.15 }, { nom: "Étanchéité", v: 0.20 },
  { nom: "Gravillons", v: 1.0 }, { nom: "Chape mortier 5cm", v: 1.08 },
];

const EXPLOITATIONS = [
  { nom: "Logements / Chambres", v: 1.5 }, { nom: "Bureaux", v: 2.5 },
  { nom: "Bureaux paysagers", v: 3.5 }, { nom: "Salles de réunion", v: 2.5 },
  { nom: "Lieux de culte / debout", v: 5.0 }, { nom: "Restaurants", v: 2.5 },
  { nom: "Circulations", v: 2.5 }, { nom: "Escaliers et halls", v: 2.5 },
  { nom: "Garages", v: 2.5 }, { nom: "Balcons", v: 3.5 },
  { nom: "Zones de dépôts", v: 3.5 }, { nom: "Toiture-terrasse", v: 1.0 },
];

function checkForfaitaire(nTravees, spans, G, Q) {
  if (nTravees < 2) return { methode: "isostatique", ok: false, reason: "1 travée : calcul isostatique" };
  const Ls = (spans || []).map(s => parseFloat(s.L) || 0).filter(l => l > 0);
  if (Ls.length < 2) return { methode: "?", ok: false, reason: "Renseignez toutes les portées" };
  const Lmin = Math.min(...Ls), Lmax = Math.max(...Ls);
  if (Q > Math.max(2 * G, 5)) return { methode: "caquot", ok: false, reason: `q > max(2G,5kN/m²) → Caquot` };
  if (Lmax / Lmin > 1.25) return { methode: "caquot", ok: false, reason: `Lmax/Lmin = ${(Lmax / Lmin).toFixed(2)} > 1,25 → Caquot` };
  return { methode: "forfaitaire", ok: true, reason: "✔ Méthode forfaitaire applicable" };
}

export default function DescenteChargesLongrine({ data, predim, onChange }) {
  const [revs, setRevs] = useState(data?.revs || []);
  const [exps, setExps] = useState(data?.exps || []);
  const [typeBat, setTypeBat] = useState(data?.typeBat || 0);
  const [largeur, setLargeur] = useState(data?.largeur || "");
  const [hasMur, setHasMur] = useState(data?.hasMur || false);
  const [murEp, setMurEp] = useState(data?.murEp || "0.2");
  const [murH, setMurH] = useState(data?.murH || "3.0");
  const [murPV, setMurPV] = useState(data?.murPV || "19");

  const h = parseFloat(predim?.hSelected) || 0;
  const b = parseFloat(predim?.bSelected) || 0;
  const spans = predim?.spans || [];
  const nTravees = predim?.nTravees || 1;
  const larg = parseFloat(largeur) || 0;

  // Poids propre longrine
  const poidsPropre = (h / 100) * (b / 100) * 25;

  // Charges surfaciques
  const sommeRev = revs.reduce((s, i) => s + (REVETEMENTS[i]?.v || 0), 0);
  const G_surf = sommeRev * larg + poidsPropre + (hasMur ? parseFloat(murEp) * parseFloat(murH) * parseFloat(murPV) : 0);
  const G = G_surf;
  const sommeExp = exps.reduce((s, i) => s + (EXPLOITATIONS[i]?.v || 0), 0);
  const Q = sommeExp * larg;
  const cg = typeBat === 0 ? 1.35 : 1.5;
  const cq = typeBat === 0 ? 1.5 : 1.65;
  const Pu = cg * G + cq * Q;
  const Ps = G + Q;
  const check = checkForfaitaire(nTravees, spans, G, Q);

  useEffect(() => {
    onChange({ revs, exps, typeBat, largeur, hasMur, murEp, murH, murPV, G, Q, Pu, Ps, methode: check.methode });
  }, [revs, exps, typeBat, largeur, hasMur, murEp, murH, murPV]);

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(d) : "—");

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">2. Descente des Charges</h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Largeur de dalle reprise (m)</label>
          <input type="number" value={largeur} onChange={e => setLargeur(e.target.value)} placeholder="ex: 2.5"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      {h > 0 && b > 0 && (
        <div className="bg-secondary/30 rounded-lg px-4 py-2 text-sm font-mono">
          Poids propre = h×b×25 = {f(h/100,2)}×{f(b/100,2)}×25 = <strong className="text-primary">{f(poidsPropre)} kN/ml</strong>
        </div>
      )}

      {/* Mur */}
      <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer ${hasMur ? "bg-primary/5 border-primary/30" : "border-border hover:bg-secondary/30"}`}>
        <input type="checkbox" checked={hasMur} onChange={e => setHasMur(e.target.checked)} className="w-4 h-4 accent-primary" />
        <span className="text-sm font-semibold">Ajouter un mur</span>
      </label>
      {hasMur && (
        <div className="grid grid-cols-3 gap-3 pl-2">
          {[["Épaisseur (m)", murEp, setMurEp, "0.2"], ["Hauteur (m)", murH, setMurH, "3.0"], ["Poids vol. kN/m³", murPV, setMurPV, "19"]].map(([label, val, set, ph]) => (
            <div key={label}>
              <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
              <input type="number" value={val} onChange={e => set(e.target.value)} placeholder={ph}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          ))}
        </div>
      )}

      {/* Revêtements */}
      <div>
        <p className="font-semibold text-sm mb-2">Revêtements :</p>
        <table className="w-full border-collapse text-sm">
          <thead><tr className="bg-primary/10">
            <th className="border border-border px-3 py-2 text-left">Nom</th>
            <th className="border border-border px-3 py-2 text-center">kN/m²</th>
            <th className="border border-border px-3 py-2 text-center">✓</th>
          </tr></thead>
          <tbody>{REVETEMENTS.map((r, i) => (
            <tr key={i} className={revs.includes(i) ? "bg-primary/5" : "hover:bg-secondary/30"}>
              <td className="border border-border px-3 py-1.5">{r.nom}</td>
              <td className="border border-border px-3 py-1.5 text-center font-mono">{r.v}</td>
              <td className="border border-border px-3 py-1.5 text-center">
                <input type="checkbox" checked={revs.includes(i)} onChange={() => setRevs(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])} className="w-4 h-4 accent-primary" />
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      {/* Exploitation */}
      <div>
        <p className="font-semibold text-sm mb-2">Charges d'exploitation :</p>
        <div className="max-h-52 overflow-y-auto border border-border rounded-lg">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-primary/10 z-10"><tr>
              <th className="border border-border px-3 py-2 text-left">Destination</th>
              <th className="border border-border px-3 py-2 text-center">kN/m²</th>
              <th className="border border-border px-3 py-2 text-center">✓</th>
            </tr></thead>
            <tbody>{EXPLOITATIONS.map((e, i) => (
              <tr key={i} className={exps.includes(i) ? "bg-primary/5" : "hover:bg-secondary/30"}>
                <td className="border border-border px-3 py-1.5 text-xs">{e.nom}</td>
                <td className="border border-border px-3 py-1.5 text-center font-mono">{e.v}</td>
                <td className="border border-border px-3 py-1.5 text-center">
                  <input type="checkbox" checked={exps.includes(i)} onChange={() => setExps(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i])} className="w-4 h-4 accent-primary" />
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Type ouvrage */}
      <div className="flex gap-2 flex-wrap">
        {[["1,35G + 1,5Q", 0], ["1,5G + 1,65Q (OA)", 1]].map(([label, val]) => (
          <button key={val} onClick={() => setTypeBat(val)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${typeBat === val ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{label}</button>
        ))}
      </div>

      {/* Méthode */}
      <div className={`rounded-xl px-4 py-3 border text-sm font-semibold ${check.ok ? "bg-green-50 border-green-200 text-green-800" : "bg-orange-50 border-orange-200 text-orange-800"}`}>
        {check.reason}
      </div>

      {/* Récap */}
      <div className="bg-primary/10 border border-primary/20 rounded-xl px-5 py-4 text-sm font-mono space-y-1">
        <p>G = <strong>{f(G)}</strong> kN/ml &nbsp;|&nbsp; Q = <strong>{f(Q)}</strong> kN/ml</p>
        <p>P<sub>s</sub> = G + Q = <strong>{f(Ps)}</strong> kN/ml</p>
        <p className="text-primary font-bold text-base">P<sub>u</sub> = <strong>{f(Pu)}</strong> kN/ml &nbsp;|&nbsp; Méthode : {check.methode}</p>
      </div>
    </div>
  );
}