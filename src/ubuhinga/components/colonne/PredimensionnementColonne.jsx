import { useState, useEffect } from "react";

const TYPES = [
  { key: "angle", label: "Poteau d'angle" },
  { key: "rive", label: "Poteau de rive" },
  { key: "interieur", label: "Poteau intérieur" },
];

export default function PredimensionnementColonne({ data, onChange }) {
  const [typePoteau, setTypePoteau] = useState(data?.typePoteau || "interieur");
  const [niveaux, setNiveaux] = useState(data?.niveaux || 2);
  const [S, setS] = useState(data?.S || ""); // surface par plancher m²
  const [a, setA] = useState(data?.a || "");
  const [b, setB] = useState(data?.b || "");

  const niveauxNum = parseInt(niveaux) || 1;
  const S_num = parseFloat(S) || 0;
  const Ne = niveauxNum;
  // A² ≥ Ne × S / 1200 (en m² → A en m → ×100 pour cm)
  const A_min_m2 = Ne * S_num / 1200;
  const A_min_cm = Math.ceil(Math.sqrt(A_min_m2) * 100);

  const sections = [20, 25, 30, 35, 40, 45, 50];

  useEffect(() => {
    onChange({ typePoteau, niveaux, S, a, b, A_min_cm, niveauxNum });
  }, [typePoteau, niveaux, S, a, b]);

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">1. Prédimensionnement du Poteau</h3>

      <div>
        <p className="text-sm font-semibold mb-2">Type de poteau :</p>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map(t => (
            <button key={t.key} onClick={() => setTypePoteau(t.key)}
              className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${typePoteau === t.key ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Nombre de niveaux supportés (N<sub>e</sub>)</label>
          <input type="number" value={niveaux} onChange={e => setNiveaux(e.target.value)} min={1} placeholder="ex: 3"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Surface par plancher S (m²)</label>
          <input type="number" value={S} onChange={e => setS(e.target.value)} placeholder="ex: 19.84"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      {A_min_cm > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>A² ≥ N<sub>e</sub> × S / 1200 = {Ne} × {S_num} / 1200 = <strong>{A_min_m2.toFixed(4)} m²</strong></p>
          <p>A<sub>min</sub> ≥ √{A_min_m2.toFixed(4)} = <strong>{A_min_cm} cm</strong></p>
        </div>
      )}

      <div>
        <p className="text-sm font-semibold mb-2">Dimensions retenues (cm) :</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">a (cm) — petite dimension</label>
            <select value={a} onChange={e => setA(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Choisir --</option>
              {sections.map(v => <option key={v} value={v}>{v} cm</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">b (cm) — grande dimension</label>
            <select value={b} onChange={e => setB(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Choisir --</option>
              {sections.map(v => <option key={v} value={v}>{v} cm</option>)}
            </select>
          </div>
        </div>
        {a && b && (
          <div className="mt-3 bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono">
            <p>Section : <strong>{a} cm × {b} cm</strong> &nbsp;|&nbsp; B<sub>r</sub> = (a−2)(b−2) = {(parseFloat(a) - 2) * (parseFloat(b) - 2)} cm²</p>
            <p>i = b/(2√3) = <strong>{(parseFloat(b) / (2 * Math.sqrt(3))).toFixed(2)} cm</strong></p>
          </div>
        )}
      </div>
    </div>
  );
}