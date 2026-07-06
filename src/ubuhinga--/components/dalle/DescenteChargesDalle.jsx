import { useState, useEffect } from "react";

const REVETEMENTS = [
  { nom: "Carreaux", valeur: 0.5 },
  { nom: "Planches en bois", valeur: 0.2 },
  { nom: "Marbre", valeur: 0.6 },
  { nom: "Mortier de ciment", valeur: 1.0 },
  { nom: "Tomettes", valeur: 0.45 },
  { nom: "Terrazzo", valeur: 0.6 },
  { nom: "Parquet", valeur: 0.15 },
  { nom: "Moquette", valeur: 0.05 },
  { nom: "PVC", valeur: 0.10 },
  { nom: "Résine époxy", valeur: 0.05 },
  { nom: "Faux plancher", valeur: 0.50 },
  { nom: "Étanchéité", valeur: 0.20 },
  { nom: "Gravillons", valeur: 1.0 },
];

const EXPLOITATIONS = [
  { nom: "Logements / Chambres / Crèches (repos)", valeur: 1.5 },
  { nom: "Hébergement collectif (dortoirs)", valeur: 2.5 },
  { nom: "Restaurants, cafés, cantines (<100 places)", valeur: 2.5 },
  { nom: "Bureaux", valeur: 2.5 },
  { nom: "Bureaux paysagers (open space)", valeur: 3.5 },
  { nom: "Salles de réunions avec tables", valeur: 2.5 },
  { nom: "Halles / gares – circulation public", valeur: 4.0 },
  { nom: "Salles d'exposition (<50 m²)", valeur: 2.5 },
  { nom: "Salles d'exposition (≥50 m²)", valeur: 3.5 },
  { nom: "Lieux de culte / réunions debout", valeur: 5.0 },
  { nom: "Tribunes / gradins debout", valeur: 6.0 },
  { nom: "Théâtres, conférences, amphithéâtres (sièges)", valeur: 4.0 },
  { nom: "Cuisines collectives (sans gros matériel)", valeur: 2.5 },
  { nom: "Cuisines collectives", valeur: 5.0 },
  { nom: "Salles de lecture de bibliothèques", valeur: 4.0 },
  { nom: "Salles de danse", valeur: 5.0 },
  { nom: "Boutiques et annexes", valeur: 5.0 },
  { nom: "Garages et parkings voitures légères", valeur: 2.5 },
  { nom: "Balcons", valeur: 3.5 },
  { nom: "Balcons recevant du public", valeur: 6.0 },
  { nom: "Circulations intérieures (générale)", valeur: 2.5 },
  { nom: "Circulations et escaliers", valeur: 4.0 },
  { nom: "Escaliers et halls d'entrée", valeur: 2.5 },
  { nom: "Halls de réception / guichets", valeur: 4.0 },
  { nom: "Combles non aménageables avec plancher", valeur: 1.0 },
  { nom: "Greniers", valeur: 2.5 },
  { nom: "Étages de caves", valeur: 2.5 },
  { nom: "Zones de dépôts", valeur: 3.5 },
  { nom: "Salles d'ordinateurs et reprographie", valeur: 2.5 },
  { nom: "Salles d'opérations / obstétrique / plâtres", valeur: 3.5 },
  { nom: "Salles de cours", valeur: 2.5 },
  { nom: "Amphithéâtres", valeur: 3.5 },
  { nom: "Ateliers et laboratoires", valeur: 2.5 },
  { nom: "Bibliothèques", valeur: 4.0 },
  { nom: "Salles polyvalentes", valeur: 4.0 },
  { nom: "Réserves et dépôts (min)", valeur: 3.5 },
  { nom: "Réserves et dépôts (max)", valeur: 6.0 },
  { nom: "Dépôts de cuisines", valeur: 6.0 },
  { nom: "Sanitaires / buanderies", valeur: 3.5 },
  { nom: "Cantines (min)", valeur: 2.5 },
  { nom: "Cantines (max)", valeur: 3.5 },
  { nom: "Salles de réunion / restauration (>100 m²)", valeur: 4.0 },
];

const TYPE_BATIMENT = [
  { nom: "Bâtiment (1,35G + 1,5Q)", coefG: 1.35, coefQ: 1.5 },
  { nom: "Ouvrage d'art (1,5G + 1,65Q)", coefG: 1.5, coefQ: 1.65 },
];

export default function DescenteChargesDalle({ ht, data, onChange }) {
  const [revetements, setRevetements] = useState(data?.revetements || []);
  const [exploitations, setExploitations] = useState(data?.exploitations || []);
  const [typeBatiment, setTypeBatiment] = useState(data?.typeBatiment || 0);

  const htM = (parseInt(ht) || 12) / 100;
  const poidsPropre = htM * 25; // kN/m²  → kN/ml (par mètre de largeur)

  const sommeRev = revetements.reduce((s, idx) => s + (REVETEMENTS[idx]?.valeur || 0), 0);
  const G = poidsPropre + sommeRev;

  const sommeExp = exploitations.reduce((s, idx) => s + (EXPLOITATIONS[idx]?.valeur || 0), 0);
  const Q = sommeExp;

  const bat = TYPE_BATIMENT[typeBatiment];
  const Pu = bat.coefG * G + bat.coefQ * Q;

  useEffect(() => {
    onChange({ revetements, exploitations, typeBatiment, G, Q, Pu });
  }, [revetements, exploitations, typeBatiment, ht]);

  const toggleRev = (idx) => {
    setRevetements((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleExp = (idx) => {
    setExploitations((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        2. Descente des Charges
      </h3>

      {/* Charges permanentes */}
      <div className="space-y-3">
        <p className="font-semibold text-sm text-foreground">Charges permanentes (G)</p>

        {/* Poids propre */}
        <div className="bg-secondary/40 rounded-lg px-4 py-3 text-sm">
          <span className="font-medium">Poids propre dalle</span>
          <span className="font-mono ml-2">= h<sub>t</sub> × 25 = {htM.toFixed(2)}m × 25 kN/m³ =</span>
          <span className="font-bold text-primary ml-2">{poidsPropre.toFixed(2)} kN/m²</span>
          <span className="text-muted-foreground ml-1">× 1m = {poidsPropre.toFixed(2)} kN/ml</span>
        </div>

        {/* Revêtements */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Revêtements (cochez les éléments présents) :</p>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-primary/10">
                <th className="border border-border px-3 py-2 text-left font-semibold">Nom</th>
                <th className="border border-border px-3 py-2 text-center font-semibold">kN/m²</th>
                <th className="border border-border px-3 py-2 text-center font-semibold">Unité</th>
                <th className="border border-border px-3 py-2 text-center font-semibold">✓</th>
              </tr>
            </thead>
            <tbody>
              {REVETEMENTS.map((r, idx) => (
                <tr key={idx} className={revetements.includes(idx) ? "bg-primary/5" : "hover:bg-secondary/30"}>
                  <td className="border border-border px-3 py-1.5">{r.nom}</td>
                  <td className="border border-border px-3 py-1.5 text-center font-mono">{r.valeur}</td>
                  <td className="border border-border px-3 py-1.5 text-center text-muted-foreground">kN/m²</td>
                  <td className="border border-border px-3 py-1.5 text-center">
                    <input type="checkbox" checked={revetements.includes(idx)} onChange={() => toggleRev(idx)} className="w-4 h-4 accent-primary" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {revetements.length > 0 && (
            <div className="mt-2 bg-secondary/30 rounded-lg px-4 py-2 text-sm font-mono">
              Σ Revêtements = {sommeRev.toFixed(3)} kN/m² × 1m =
              <strong className="text-primary ml-2">{sommeRev.toFixed(3)} kN/ml</strong>
            </div>
          )}
        </div>

        <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm font-semibold">
          G total = {poidsPropre.toFixed(2)} + {sommeRev.toFixed(3)} =
          <span className="text-primary ml-2 text-base">{G.toFixed(3)} kN/ml</span>
        </div>
      </div>

      {/* Charges exploitation */}
      <div className="space-y-3">
        <p className="font-semibold text-sm text-foreground">Charges d'exploitation (Q)</p>
        <div>
          <p className="text-xs text-muted-foreground mb-2">Destinations (cochez ce qui s'applique) :</p>
          <div className="max-h-64 overflow-y-auto border border-border rounded-lg">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 bg-primary/10 z-10">
                <tr>
                  <th className="border border-border px-3 py-2 text-left font-semibold">Destination</th>
                  <th className="border border-border px-3 py-2 text-center font-semibold">kN/m²</th>
                  <th className="border border-border px-3 py-2 text-center font-semibold">✓</th>
                </tr>
              </thead>
              <tbody>
                {EXPLOITATIONS.map((e, idx) => (
                  <tr key={idx} className={exploitations.includes(idx) ? "bg-primary/5" : "hover:bg-secondary/30"}>
                    <td className="border border-border px-3 py-1.5 text-xs">{e.nom}</td>
                    <td className="border border-border px-3 py-1.5 text-center font-mono">{e.valeur}</td>
                    <td className="border border-border px-3 py-1.5 text-center">
                      <input type="checkbox" checked={exploitations.includes(idx)} onChange={() => toggleExp(idx)} className="w-4 h-4 accent-primary" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-2 bg-secondary/30 rounded-lg px-4 py-2 text-sm font-semibold">
            Q = {sommeExp.toFixed(3)} kN/m² × 1m =
            <strong className="text-primary ml-2">{Q.toFixed(3)} kN/ml</strong>
          </div>
        </div>
      </div>

      {/* Type de bâtiment */}
      <div className="space-y-2">
        <p className="font-semibold text-sm text-foreground">Type d'ouvrage :</p>
        <div className="flex flex-col gap-2">
          {TYPE_BATIMENT.map((t, idx) => (
            <label key={idx} className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${typeBatiment === idx ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="typeBatiment" checked={typeBatiment === idx} onChange={() => setTypeBatiment(idx)} className="accent-primary" />
              <span className="text-sm font-medium">{t.nom}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Pu */}
      <div className="bg-primary/10 border border-primary/20 rounded-xl px-5 py-4 space-y-1">
        <p className="text-sm font-bold text-foreground">Charge ultime P<sub>u</sub> :</p>
        <p className="font-mono text-sm">
          P<sub>u</sub> = {bat.coefG} × G + {bat.coefQ} × Q
          = {bat.coefG} × {G.toFixed(3)} + {bat.coefQ} × {Q.toFixed(3)}
        </p>
        <p className="text-primary font-bold text-xl">
          P<sub>u</sub> = {Pu.toFixed(3)} kN/ml
        </p>
      </div>
    </div>
  );
}