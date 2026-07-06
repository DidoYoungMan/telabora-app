import { useState } from "react";
import { Plus, Trash2, CheckCircle, Download } from "lucide-react";
import SemelleFilanteBAEL from "./SemelleFilanteBAEL";
import RadierGeneralBAEL from "./RadierGeneralBAEL";
import { exportSemellesToWord } from "./WordExportSemelle";

const HA_DIAMS = [10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);
const FBC = 141.67;

function choixAciers(Ast) {
  const res = [];
  for (let n = 4; n <= 14; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.6) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 4);
}

function newSemelle(idx) {
  return { id: Date.now() + idx, nom: `S${idx + 1}`, data: {}, done: false };
}

// ============================
// SEMELLE ISOLÉE FORM
// ============================
function SemelleForm({ data, onChange }) {
  const [Nu, setNu] = useState(data?.Nu || "");
  const [sigmaSol, setSigmaSol] = useState(data?.sigmaSol || "0.745");
  const [a_col, setACol] = useState(data?.a_col || "20");
  const [b_col, setBCol] = useState(data?.b_col || "20");
  const [typeSection, setTypeSection] = useState(data?.typeSection || "carree");
  const [fc28, setFc28] = useState(data?.fc28 || "250");
  const [fe, setFe] = useState(data?.fe || "400");
  const [poidsLongrine, setPoidsLongrine] = useState(data?.poidsLongrine || "");
  const [poidsColonne, setPoidsColonne] = useState(data?.poidsColonne || "");
  const [autresCharges, setAutresCharges] = useState(data?.autresCharges || "");
  const [hSelected, setHSelected] = useState(data?.hSelected || "");

  const Nu_num = parseFloat(Nu) || 0;
  const sigma = parseFloat(sigmaSol) || 0.745;
  const a_c = parseFloat(a_col) || 20;
  const b_c = parseFloat(b_col) || a_c;

  const Nu_total_daN = (Nu_num + (parseFloat(poidsLongrine) || 0) + (parseFloat(poidsColonne) || 0) + (parseFloat(autresCharges) || 0)) * 100;
  const S = Nu_total_daN / sigma;
  const A = Math.ceil(Math.sqrt(S));
  const h_min = Math.ceil((A - a_c) / 4);
  const h_options = [20, 25, 30, 35, 40, 45, 50, 60, 70];
  const h = parseFloat(hSelected) || 0;
  const d = 0.9 * h;
  const fe_bars = parseFloat(fe) * 10 || 4000;
  const sigmaS = fe_bars / 1.15;
  const Ast_calc = h > 0 && A > 0 ? (Nu_total_daN * (A - a_c)) / (8 * d * sigmaS) : null;
  const sigma_poinc = h > 0 ? Nu_total_daN / (4 * h * (a_c + b_c + 2 * h)) : 0;
  const tau_beton = 0.5 * (parseFloat(fc28) * 0.1);

  const { useState: _u, useEffect: _e, ...rest } = { useState, useEffect: undefined };

  // Sync
  const sync = (overrides = {}) => {
    onChange({ Nu, sigmaSol, a_col, b_col, typeSection, fc28, fe, poidsLongrine, poidsColonne, autresCharges, hSelected, A, S, Ast_calc, ...overrides });
  };

  const setField = (setter, val, key) => {
    setter(val);
    onChange({ Nu, sigmaSol, a_col, b_col, typeSection, fc28, fe, poidsLongrine, poidsColonne, autresCharges, hSelected, A, S, Ast_calc, [key]: val });
  };

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(d) : "—");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold mb-3">Descente de charges :</p>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["N<sub>u</sub> venant des niveaux (kN)", Nu, v => setField(setNu, v, "Nu"), "ex: 638"],
            ["Poids longrine (kN)", poidsLongrine, v => setField(setPoidsLongrine, v, "poidsLongrine"), "ex: 4.35"],
            ["Poids demi-colonne (kN)", poidsColonne, v => setField(setPoidsColonne, v, "poidsColonne"), "ex: 5.85"],
            ["Autres charges (kN)", autresCharges, v => setField(setAutresCharges, v, "autresCharges"), "ex: 0"],
          ].map(([label, val, set, ph]) => (
            <div key={ph}>
              <label className="text-xs text-muted-foreground mb-1 block" dangerouslySetInnerHTML={{ __html: label }} />
              <input type="number" value={val} onChange={e => set(e.target.value)} placeholder={ph}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          ))}
        </div>
        <div className="mt-3 bg-secondary/30 rounded-lg px-4 py-2 text-sm font-mono">
          N<sub>u,total</sub> = <strong>{f(Nu_total_daN / 100, 2)} kN = {f(Nu_total_daN, 0)} daN</strong>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">σ<sub>sol</sub> admissible (bars)</label>
          <input type="number" value={sigmaSol} onChange={e => setField(setSigmaSol, e.target.value, "sigmaSol")} placeholder="0.745"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Type section</label>
          <div className="flex gap-2 mt-1">
            {[["carree", "Carrée"], ["rectangulaire", "Rectangulaire"]].map(([k, l]) => (
              <button key={k} onClick={() => setField(setTypeSection, k, "typeSection")}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${typeSection === k ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{l}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">a — côté colonne (cm)</label>
          <input type="number" value={a_col} onChange={e => setField(setACol, e.target.value, "a_col")} placeholder="20"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">b (cm)</label>
          <input type="number" value={b_col} onChange={e => setField(setBCol, e.target.value, "b_col")} placeholder="20"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Acier (MPa)</label>
          <select value={fe} onChange={e => setField(setFe, e.target.value, "fe")}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="400">FeE400 (400 MPa)</option>
            <option value="500">FeE500 (500 MPa)</option>
          </select>
        </div>
      </div>

      {Nu_total_daN > 0 && sigma > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>S = N<sub>u</sub>/σ = {f(Nu_total_daN, 0)}/{f(sigma, 3)} = <strong>{f(S, 0)} cm²</strong></p>
          <p>A = √S = <strong>{f(A, 0)} cm</strong> → adopter <strong>{Math.ceil(A / 10) * 10} cm × {Math.ceil(A / 10) * 10} cm</strong></p>
          <p>h<sub>min</sub> ≥ (A−a)/4 = <strong>{f(h_min, 0)} cm</strong></p>
        </div>
      )}

      {A > 0 && (
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Hauteur h (cm) — min {h_min} cm</label>
          <div className="flex gap-2 flex-wrap">
            {h_options.filter(v => v >= h_min - 5).map(v => (
              <button key={v} onClick={() => setField(setHSelected, v, "hSelected")}
                className={`px-4 py-2 rounded-xl border text-sm font-bold transition-all ${hSelected == v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
          {h > 0 && <p className="text-xs text-muted-foreground mt-1">d = 0,9h = <strong>{f(0.9 * h, 1)} cm</strong></p>}
        </div>
      )}

      {Ast_calc !== null && d > 0 && (
        <div className="space-y-4">
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold">Armatures : A<sub>s</sub> = N<sub>u</sub>(A−a)/(8·d·σ<sub>s</sub>)</p>
            <p className="text-primary font-bold text-base">A<sub>s</sub> = <strong>{f(Ast_calc, 3)} cm²</strong></p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 grid grid-cols-2 gap-2">
            {choixAciers(Ast_calc).map((c, i) => (
              <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                <p className="font-bold text-green-700">{c.n} HA{c.diam}</p>
                <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                <p className="text-xs text-muted-foreground">st ≈ {A > 0 ? Math.floor(Math.ceil(A / 10) * 10 / c.n) : "—"} cm</p>
              </div>
            ))}
          </div>
          <div className={`rounded-xl px-4 py-3 border text-sm font-mono ${sigma_poinc <= tau_beton ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
            <p className="font-bold mb-1">Poinçonnement :</p>
            <p>τ = {f(sigma_poinc, 3)} bars | τ<sub>adm</sub> = {f(tau_beton, 2)} bars
              <span className={`ml-2 font-bold ${sigma_poinc <= tau_beton ? "text-green-700" : "text-red-700"}`}>
                {sigma_poinc <= tau_beton ? "✔ OK" : "✗ Augmenter h"}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================
// COMPOSANT PRINCIPAL
// ============================
const SUB_TYPES = [
  { key: "isolee", label: "Semelle Isolée", icon: "🔲" },
  { key: "filante", label: "Semelle Filante", icon: "➖" },
  { key: "radier", label: "Radier Général", icon: "⬛" },
];

export default function SemelleBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree || {};
  const [subType, setSubType] = useState(saved.subType || "isolee");
  const [semelles, setSemelles] = useState(saved.semelles?.length > 0 ? saved.semelles : [newSemelle(0)]);
  const [activeIdx, setActiveIdx] = useState(0);

  const update = (data) => {
    setSemelles(prev => {
      const next = prev.map((s, i) => i === activeIdx ? { ...s, data } : s);
      onSave("semelles", next);
      return next;
    });
  };

  const markDone = () => {
    setSemelles(prev => {
      const next = prev.map((s, i) => i === activeIdx ? { ...s, done: true } : s);
      if (activeIdx < next.length - 1) {
        setActiveIdx(activeIdx + 1);
        onSave("semelles", next);
        return next;
      }
      const withNew = [...next, newSemelle(next.length)];
      onSave("semelles", withNew);
      setActiveIdx(withNew.length - 1);
      return withNew;
    });
  };

  const del = (idx) => {
    if (semelles.length === 1) return;
    setSemelles(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("semelles", next);
      setActiveIdx(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const handleExport = () => {
    const radierData = saved.radier;
    const semellesFilantes = saved.semellesFilantes;
    exportSemellesToWord(subType === "isolee" ? semelles : [], subType === "filante" ? semellesFilantes : [], subType === "radier" ? radierData : null);
  };

  return (
    <div className="space-y-5">
      {/* Sub-type selector */}
      <div className="flex items-center gap-3 flex-wrap">
        {SUB_TYPES.map(t => (
          <button key={t.key} onClick={() => { setSubType(t.key); onSave("subType", t.key); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-bold transition-all ${subType === t.key ? "bg-primary text-white border-primary shadow-sm" : "bg-card border-border hover:border-primary/40 hover:bg-primary/5"}`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
        <button onClick={handleExport}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all">
          <Download className="w-3.5 h-3.5" /> Exporter Word
        </button>
      </div>

      {/* SEMELLE ISOLÉE */}
      {subType === "isolee" && (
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
            <h3 className="font-bold text-foreground text-base border-b border-border pb-2 mb-5">
              Semelle Isolée — {semelles[activeIdx]?.nom}
            </h3>
            <SemelleForm data={semelles[activeIdx]?.data || {}} onChange={update} />
            <div className="mt-6 flex justify-end">
              <button onClick={markDone}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
                <CheckCircle className="w-4 h-4" /> OK — Semelle suivante
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEMELLE FILANTE */}
      {subType === "filante" && (
        <SemelleFilanteBAEL element={element} onSave={onSave} />
      )}

      {/* RADIER GÉNÉRAL */}
      {subType === "radier" && (
        <RadierGeneralBAEL element={element} onSave={onSave} />
      )}
    </div>
  );
}