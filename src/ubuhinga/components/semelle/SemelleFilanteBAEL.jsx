import { useState, useEffect } from "react";
import { Plus, Trash2, CheckCircle } from "lucide-react";

const HA_DIAMS = [10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);
const FBC = 141.67;

function choixAciers(Ast) {
  const res = [];
  for (let n = 4; n <= 16; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.6) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 4);
}

function newSF(idx) {
  return { id: Date.now() + idx, nom: `SF${idx + 1}`, data: {}, done: false };
}

function SemelleFilanteForm({ data, onChange }) {
  const [Nu, setNu] = useState(data?.Nu || "");
  const [Ns, setNs] = useState(data?.Ns || "");
  const [sigmaSol, setSigmaSol] = useState(data?.sigmaSol || "140");
  const [L, setL] = useState(data?.L || "");
  const [a_col, setACol] = useState(data?.a_col || "30");
  const [b_col, setBCol] = useState(data?.b_col || "30");
  const [fe, setFe] = useState(data?.fe || "400");

  const Nu_kN = parseFloat(Nu) || 0;
  const Ns_kN = parseFloat(Ns) || 0;
  const sigma = parseFloat(sigmaSol) || 140;
  const L_m = parseFloat(L) || 0;
  const a = parseFloat(a_col) / 100 || 0.30;
  const b = parseFloat(b_col) / 100 || 0.30;
  const fe_val = parseFloat(fe) || 400;

  // B ≥ Ns / (σ × L)
  const B_min = L_m > 0 ? Ns_kN / (sigma * L_m) : 0;
  const B = Math.ceil(B_min * 10) / 10;

  // Hauteur: h ≥ (B - b) / 4
  const h_min = Math.ceil(((B - b) / 4) * 100);
  const h_options = [20, 25, 30, 35, 40, 45, 50, 60];
  const [hSelected, setHSelected] = useState(data?.hSelected || "");
  const h = parseFloat(hSelected) || 0;
  const d = 0.9 * h;

  // Armatures
  const sigmaS = (fe_val * 10) / 1.15;
  const Ast = h > 0 && B > 0 ? (Nu_kN * 100 * (B * 100 - b * 100)) / (8 * d * sigmaS) : null;

  useEffect(() => {
    onChange({ Nu, Ns, sigmaSol, L, a_col, b_col, fe, hSelected, B, Ast });
  }, [Nu, Ns, sigmaSol, L, a_col, b_col, fe, hSelected]);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        {[
          ["N<sub>u</sub> (kN)", Nu, setNu, "ex: 900"],
          ["N<sub>ser</sub> (kN)", Ns, setNs, "ex: 640"],
          ["σ<sub>sol</sub> admissible (kN/m²)", sigmaSol, setSigmaSol, "140"],
          ["Longueur semelle L (m)", L, setL, "ex: 10"],
          ["a — petit côté colonne (cm)", a_col, setACol, "30"],
          ["b — grand côté colonne (cm)", b_col, setBCol, "30"],
        ].map(([label, val, set, ph]) => (
          <div key={ph}>
            <label className="text-xs text-muted-foreground mb-1 block" dangerouslySetInnerHTML={{ __html: label }} />
            <input type="number" value={val} onChange={e => set(e.target.value)} placeholder={ph}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
          <button key={v} onClick={() => setFe(v)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
      </div>

      {B_min > 0 && (
        <div className="space-y-4">
          {/* Étape 1 : Largeur B */}
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">📐 Étape 1 — Largeur de la semelle :</p>
            <p>Condition : B ≥ N<sub>ser</sub> / (σ<sub>sol</sub> × L)</p>
            <p>B ≥ {f(Ns_kN,1)} / ({f(sigma,0)} × {f(L_m,1)}) = <strong>{f(B_min,3)} m</strong></p>
            <p>→ Adopter B = <strong className="text-primary">{f(B,2)} m</strong></p>
          </div>

          {/* Étape 2 : Hauteur minimale */}
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">📏 Étape 2 — Hauteur minimale :</p>
            <p>Condition de rigidité : h ≥ (B − b) / 4</p>
            <p>h<sub>min</sub> = ({f(B,2)} − {f(b,2)}) / 4 = {f((B - b) / 4, 3)} m = <strong>{h_min} cm</strong></p>
          </div>
        </div>
      )}

      {B > 0 && (
        <div>
          <label className="text-xs text-muted-foreground mb-1 block font-semibold">Étape 3 — Hauteur h (cm) — min {h_min} cm</label>
          <div className="flex gap-2 flex-wrap">
            {h_options.filter(v => v >= h_min - 5).map(v => (
              <button key={v} onClick={() => setHSelected(v)}
                className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${parseInt(hSelected) === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
          {h > 0 && (
            <div className="mt-2 bg-secondary/30 rounded-lg px-3 py-2 text-xs font-mono">
              <p>Enrobage = 3 cm | Ø supposé = 8 mm</p>
              <p>d = 0,9 × h = 0,9 × {h} = <strong className="text-primary">{f(d,1)} cm</strong></p>
            </div>
          )}
        </div>
      )}

      {Ast !== null && d > 0 && (
        <div className="space-y-3">
          {/* Étape 4 : Calcul pression du sol */}
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">🔍 Étape 4 — Pression du sol (ELU) :</p>
            <p>q<sub>u</sub> = N<sub>u</sub> / (B × L) = {f(Nu_kN,1)} / ({f(B,2)} × {f(L_m,1)}) = <strong>{f(L_m > 0 ? Nu_kN / (B * L_m) : 0, 2)} kN/m²</strong></p>
            <p>Porte-à-faux : D = (B − b) / 2 = ({f(B,2)} − {f(b,2)}) / 2 = <strong>{f((B - b) / 2, 3)} m</strong></p>
            <p>Moment : M<sub>u</sub> = q<sub>u</sub> × D² / 2 = {f(L_m > 0 ? Nu_kN / (B * L_m) : 0, 2)} × {f(((B - b) / 2)**2, 4)} / 2 = <strong>{f(L_m > 0 ? (Nu_kN / (B * L_m)) * ((B - b) / 2)**2 / 2 : 0, 3)} kN.m/ml</strong></p>
          </div>

          {/* Étape 5 : Armatures */}
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">🔩 Étape 5 — Section des armatures :</p>
            <p>Formule : A<sub>x</sub> = N<sub>u</sub> × (B − b) / (8 × d × σ<sub>s</sub>)</p>
            <p>σ<sub>s</sub> = f<sub>e</sub> / γ<sub>s</sub> = {fe_val * 10} / 1,15 = <strong>{f(sigmaS, 2)} bars</strong></p>
            <p>A<sub>x</sub> = {f(Nu_kN,1)} × 100 × ({f(B*100,1)} − {f(b*100,1)}) / (8 × {f(d,2)} × {f(sigmaS,2)})</p>
            <p className="text-primary font-bold text-base">A<sub>x</sub> = A<sub>y</sub> = <strong>{f(Ast,3)} cm²/ml</strong></p>
            <p className="text-xs text-muted-foreground mt-1">Armatures transversales (perpendiculaires au mur) — espacement ≤ min(B, 40 cm)</p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-3 grid grid-cols-2 gap-2">
            <p className="col-span-2 text-xs font-bold text-green-800 mb-1">Choix des aciers :</p>
            {choixAciers(Ast).map((c, i) => (
              <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                <p className="font-bold text-green-700">{c.n} HA{c.diam}/ml</p>
                <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                <p className="text-xs text-muted-foreground">st ≈ {c.n > 0 ? Math.floor(B * 100 / c.n) : "—"} cm</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SemelleFilanteBAEL({ element, onSave }) {
  const saved = element?.donnees_entree?.semellesFilantes;
  const [semelles, setSemelles] = useState(saved?.length > 0 ? saved : [newSF(0)]);
  const [activeIdx, setActiveIdx] = useState(0);

  const update = (data) => {
    setSemelles(prev => {
      const next = prev.map((s, i) => i === activeIdx ? { ...s, data } : s);
      onSave("semellesFilantes", next);
      return next;
    });
  };

  const markDone = () => {
    setSemelles(prev => {
      const next = prev.map((s, i) => i === activeIdx ? { ...s, done: true } : s);
      onSave("semellesFilantes", next);
      if (activeIdx < next.length - 1) setActiveIdx(activeIdx + 1);
      else {
        const withNew = [...next, newSF(next.length)];
        onSave("semellesFilantes", withNew);
        setSemelles(withNew);
        setActiveIdx(withNew.length - 1);
      }
      return next;
    });
  };

  const del = (idx) => {
    if (semelles.length === 1) return;
    setSemelles(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("semellesFilantes", next);
      setActiveIdx(Math.min(idx, next.length - 1));
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {semelles.map((s, i) => (
          <div key={s.id} className="flex items-center gap-1">
            <button onClick={() => setActiveIdx(i)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all flex items-center gap-1.5 ${activeIdx === i ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>
              {s.done && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
              {s.nom}
            </button>
            {semelles.length > 1 && (
              <button onClick={() => del(i)} className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all">
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-bold text-foreground text-base border-b border-border pb-2 mb-5">Semelle Filante — {semelles[activeIdx]?.nom}</h3>
        <SemelleFilanteForm data={semelles[activeIdx]?.data || {}} onChange={update} />
        <div className="mt-6 flex justify-end">
          <button onClick={markDone}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
            <CheckCircle className="w-4 h-4" /> OK — Semelle suivante
          </button>
        </div>
      </div>
    </div>
  );
}