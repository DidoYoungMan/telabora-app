import { useState } from "react";
import { CheckCircle, Download } from "lucide-react";
import AscenseurBAELCalcul from "../ascenseur/AscenseurBAELCalcul";
import { downloadWord, downloadExcel, downloadPDF } from "../../utils/exportHelpers";

// ============================
// MUR SIMPLE — Voile BA BAEL
// ============================
function MurSimple({ element, onSave }) {
  const saved = element?.donnees_entree?.murSimple || {};
  const [L, setL] = useState(saved.L || "");
  const [H, setH] = useState(saved.H || "");
  const [e, setE] = useState(saved.e || "20");
  const [Nu, setNu] = useState(saved.Nu || "");
  const [fe, setFe] = useState(saved.fe || "400");
  const [done, setDone] = useState(saved.done || false);

  const l = parseFloat(L) || 0;
  const h = parseFloat(H) || 0;
  const ep = parseFloat(e) || 20;
  const nu = parseFloat(Nu) || 0;
  const fe_val = parseFloat(fe) || 400;

  // Prédimensionnement : e ≥ H/20
  const e_min = Math.ceil(h / 20 * 100); // cm
  const d = 0.9 * ep; // cm
  const sigmaS = (fe_val * 10) / 1.15;
  const FBC = 141.67;

  // Armature verticale : Nu/(0.85*fbc*b*e + sigmaS*Av) → Av ≥ (Nu - 0.85*fbc*100*d) / sigmaS
  const Av_calc = nu > 0 && d > 0 ? (nu * 100 - 0.85 * FBC * 100 * d) / sigmaS : null;
  const Av_min = 0.001 * 100 * ep; // 0.1% bh
  const Av = Av_calc !== null ? Math.max(Av_calc, Av_min) : null;

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  const sync = (overrides = {}) => {
    onSave("murSimple", { L, H, e, Nu, fe, done, ...overrides });
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">Mur Banché Simple — Voile BA</h3>

      <div className="grid grid-cols-2 gap-4">
        {[
          ["Longueur du mur L (m)", L, setL, "ex: 5.0"],
          ["Hauteur du mur H (m)", H, setH, "ex: 3.0"],
          ["Épaisseur e (cm) — min H/20", e, setE, "20"],
          ["N<sub>u</sub> charge verticale (kN/ml)", Nu, setNu, "ex: 150"],
        ].map(([label, val, set, ph]) => (
          <div key={ph}>
            <label className="text-xs text-muted-foreground mb-1 block" dangerouslySetInnerHTML={{ __html: label }} />
            <input type="number" value={val} onChange={ev => { set(ev.target.value); sync({ [label.includes("L") ? "L" : label.includes("H") ? "H" : label.includes("e") ? "e" : "Nu"]: ev.target.value }); }}
              placeholder={ph} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
          <button key={v} onClick={() => { setFe(v); sync({ fe: v }); }}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
      </div>

      {h > 0 && ep > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>e<sub>min</sub> = H/20 = {h}/20 = <strong>{f(h / 20, 2)} m = {e_min} cm</strong>
            <span className={`ml-2 font-bold ${ep >= e_min ? "text-green-700" : "text-red-700"}`}>
              {ep >= e_min ? "✔ OK" : "✗ Augmenter e"}
            </span>
          </p>
          <p>d = 0,9e = <strong>{f(d, 1)} cm</strong></p>
        </div>
      )}

      {Av !== null && (
        <div className="space-y-3">
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
            <p>A<sub>v,min</sub> = 0,1% × 100 × e = <strong>{f(Av_min, 3)} cm²/ml</strong></p>
            {Av_calc !== null && <p>A<sub>v,calc</sub> = <strong>{f(Av_calc, 3)} cm²/ml</strong></p>}
            <p className="text-primary font-bold text-base">A<sub>v,retenu</sub> = <strong>{f(Av, 3)} cm²/ml</strong></p>
            <p className="text-xs text-muted-foreground">Armatures horizontales : A<sub>h</sub> = A<sub>v</sub>/2 = <strong>{f(Av / 2, 3)} cm²/ml</strong></p>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={() => { setDone(true); onSave("murSimple", { L, H, e, Nu, fe, done: true }); }}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${done ? "bg-green-500 text-white" : "bg-green-600 text-white hover:bg-green-700"}`}>
          <CheckCircle className="w-4 h-4" /> {done ? "✔ Terminé" : "OK — Terminé"}
        </button>
      </div>
    </div>
  );
}

// ============================
// PISCINE — Mur en contact avec eau
// ============================
function PiscineMur({ element, onSave }) {
  const saved = element?.donnees_entree?.piscine || {};
  const [H, setH] = useState(saved.H || "");
  const [L, setL] = useState(saved.L || "");
  const [e, setE] = useState(saved.e || "");
  const [fe, setFe] = useState(saved.fe || "400");
  const [done, setDone] = useState(saved.done || false);

  const h = parseFloat(H) || 0; // hauteur d'eau = h
  const ep = parseFloat(e) || 0;
  const fe_val = parseFloat(fe) || 400;

  // Pression hydrostatique maximale
  const gamma_eau = 10; // kN/m³
  const Pu_hydro = 1.5 * gamma_eau * h; // kN/m² à la base
  const FBC = 141.67;
  const d = ep > 0 ? 0.9 * ep : 0; // cm
  const sigmaS = (fe_val * 10) / 1.15;

  // Moment max (console encastrée) : Mu = Pu × H² / 6
  const Mu_kNm = h > 0 ? Pu_hydro * h * h / 6 : 0;
  const Mu_daNcm = Mu_kNm * 10000;
  const mu = d > 0 ? Mu_daNcm / (100 * d * d * FBC) : 0;
  const alfa = mu > 0 ? 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu))) : 0;
  const zb = d * (1 - 0.4 * alfa);
  const Ast = zb > 0 ? Mu_daNcm / (zb * sigmaS) : 0;

  // Épaisseur min : e ≥ H/12 (recommandation)
  const e_min = Math.ceil(h / 12 * 100);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">Mur de Piscine — Voile en contact avec l'eau</h3>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
        <strong>Modèle :</strong> console encastrée en pied — pression hydrostatique triangulaire γ<sub>eau</sub> = 10 kN/m³.
        Fissuration très préjudiciable (piscine).
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          ["Hauteur d'eau H (m)", H, setH, "ex: 2.0"],
          ["Longueur du mur L (m)", L, setL, "ex: 8.0"],
          ["Épaisseur e (cm) — min H/12", e, setE, ""],
          ["Acier (MPa)", fe, setFe, "400"],
        ].map(([label, val, set, ph], idx) => (
          idx < 3 ? (
            <div key={label}>
              <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
              <input type="number" value={val} onChange={ev => set(ev.target.value)} placeholder={ph || (idx === 2 ? String(e_min) : ph)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          ) : null
        ))}
      </div>

      <div className="flex gap-2">
        {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
          <button key={v} onClick={() => setFe(v)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
      </div>

      {h > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>P<sub>u</sub>(base) = 1,5 × γ<sub>eau</sub> × H = 1,5 × 10 × {h} = <strong>{f(Pu_hydro, 2)} kN/m²</strong></p>
          <p>M<sub>u</sub> = P<sub>u</sub> × H² / 6 = <strong>{f(Mu_kNm, 3)} kN.m/ml</strong></p>
          {e_min > 0 && <p>e<sub>min</sub> = H/12 = <strong>{e_min} cm</strong>
            {ep > 0 && <span className={`ml-2 font-bold ${ep >= e_min ? "text-green-700" : "text-red-700"}`}>{ep >= e_min ? "✔ OK" : "✗ Insuffisant"}</span>}
          </p>}
        </div>
      )}

      {Ast > 0 && d > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>μ = {f(mu, 4)} → <span className="font-bold text-primary">Pivot {mu <= 0.186 ? "A" : "B"}</span></p>
          <p>z<sub>b</sub> = {f(zb, 2)} cm</p>
          <p className="text-primary font-bold text-base">A<sub>st</sub> = <strong>{f(Ast, 3)} cm²/ml</strong></p>
          <p className="text-xs text-muted-foreground">Armatures côté eau (face tendue) — espacées tous les 15 cm max</p>
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={() => { setDone(true); onSave("piscine", { H, L, e, fe, done: true }); }}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${done ? "bg-green-500 text-white" : "bg-green-600 text-white hover:bg-green-700"}`}>
          <CheckCircle className="w-4 h-4" /> {done ? "✔ Terminé" : "OK — Terminé"}
        </button>
      </div>
    </div>
  );
}

// ============================
// COMPOSANT PRINCIPAL
// ============================
const SUB_TYPES = [
  { key: "ascenseur", label: "Gaine d'Ascenseur", icon: "🛗" },
  { key: "piscine", label: "Mur de Piscine", icon: "🏊" },
  { key: "simple", label: "Mur Simple (Voile)", icon: "🧱" },
];

export default function MurBancheBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree || {};
  const [subType, setSubType] = useState(saved.subTypeMur || "ascenseur");

  const handleExport = () => {
    const content = `<h1>Mur Banché BAEL 91</h1><h2>Type : ${subType}</h2>`;
    downloadWord(content, "mur_banche_bael.doc");
  };

  return (
    <div className="space-y-5">
      {/* Sub-type selector */}
      <div className="flex items-center gap-3 flex-wrap">
        {SUB_TYPES.map(t => (
          <button key={t.key} onClick={() => { setSubType(t.key); onSave("subTypeMur", t.key); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-bold transition-all ${subType === t.key ? "bg-primary text-white border-primary shadow-sm" : "bg-card border-border hover:border-primary/40 hover:bg-primary/5"}`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <button onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all">
            <Download className="w-3 h-3" /> Word
          </button>
          <button onClick={() => downloadPDF(`<h1>Mur Banch\u00e9 BAEL</h1><h2>${subType}</h2>`, "mur_banche.pdf")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-all">
            <Download className="w-3 h-3" /> PDF
          </button>
        </div>
      </div>

      {subType === "ascenseur" && (
        <div className="space-y-3">
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-800">
            <p className="font-bold mb-1">Gaine d'Ascenseur — NF P82-209 / NF P82-208</p>
            <p>Un ascenseur est un dispositif mobile assurant le déplacement des personnes et des objets en hauteur sur des niveaux définis d'une construction.
            Les dimensions assurent la protection contre le feu et le bruit (épaisseur dalle machine ≥ 15 cm, vitesse &gt; 1 m/s).</p>
          </div>
          <AscenseurBAELCalcul element={element} onSave={onSave} />
        </div>
      )}

      {subType === "piscine" && (
        <PiscineMur element={element} onSave={onSave} />
      )}

      {subType === "simple" && (
        <MurSimple element={element} onSave={onSave} />
      )}
    </div>
  );
}