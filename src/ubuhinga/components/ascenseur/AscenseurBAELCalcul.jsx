import { useState, useEffect } from "react";
import { CheckCircle } from "lucide-react";

// Coefficients tables dalle 2 sens (BAEL)
const TABLE_MU = [
  { a: 0.40, mx: 0.1101, my: 0.0275 },
  { a: 0.45, mx: 0.1065, my: 0.0300 },
  { a: 0.50, mx: 0.1030, my: 0.0323 },
  { a: 0.55, mx: 0.0982, my: 0.0341 },
  { a: 0.60, mx: 0.0921, my: 0.0358 },
  { a: 0.65, mx: 0.0850, my: 0.0371 },
  { a: 0.70, mx: 0.0771, my: 0.0381 },
  { a: 0.75, mx: 0.0689, my: 0.0387 },
  { a: 0.80, mx: 0.0607, my: 0.0391 },
  { a: 0.85, mx: 0.0526, my: 0.0393 },
  { a: 0.90, mx: 0.0449, my: 0.0393 },
  { a: 0.95, mx: 0.0378, my: 0.0391 },
  { a: 1.00, mx: 0.0312, my: 0.0387 },
];

function interpolate(alpha) {
  if (alpha <= 0.40) return TABLE_MU[0];
  if (alpha >= 1.00) return TABLE_MU[TABLE_MU.length - 1];
  for (let i = 0; i < TABLE_MU.length - 1; i++) {
    const a0 = TABLE_MU[i].a, a1 = TABLE_MU[i + 1].a;
    if (alpha >= a0 && alpha <= a1) {
      const t = (alpha - a0) / (a1 - a0);
      return {
        mx: TABLE_MU[i].mx + t * (TABLE_MU[i + 1].mx - TABLE_MU[i].mx),
        my: TABLE_MU[i].my + t * (TABLE_MU[i + 1].my - TABLE_MU[i].my),
      };
    }
  }
  return TABLE_MU[TABLE_MU.length - 1];
}

const HA_DIAMS = [8, 10, 12, 14, 16];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);
const FBC = 141.67;

function choixAciers(Ast) {
  const res = [];
  for (let n = 4; n <= 14; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.6) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 3);
}

const STAGES = [
  { key: "predim", num: 1, label: "Prédimensionnement" },
  { key: "descente", num: 2, label: "Descente des charges" },
  { key: "dim", num: 3, label: "Dalle machine" },
];

// ============================
// ETAPE 1 — Prédim
// ============================
function PredimAscenseur({ data, onChange }) {
  const [LG, setLG] = useState(data?.LG || "1.50");
  const [LC, setLC] = useState(data?.LC || "1.10");
  const [PC, setPC] = useState(data?.PC || "1.40");
  const [PG, setPG] = useState(data?.PG || "1.70");
  const [HC, setHC] = useState(data?.HC || "2.20");
  const [Lp, setLp] = useState(data?.Lp || "0.80");
  const [Hp, setHp] = useState(data?.Hp || "2.00");
  const [e, setE] = useState(data?.e || "20");
  const [C, setC] = useState(data?.C || "19.20");

  useEffect(() => {
    onChange({ LG, LC, PC, PG, HC, Lp, Hp, e, C });
  }, [LG, LC, PC, PG, HC, Lp, Hp, e, C]);

  const fields = [
    ["Largeur de la gaine LG (m)", LG, setLG, "1.50"],
    ["Largeur de la cabine LC (m)", LC, setLC, "1.10"],
    ["Profondeur de la cabine PC (m)", PC, setPC, "1.40"],
    ["Profondeur de la gaine PG (m)", PG, setPG, "1.70"],
    ["Hauteur de la cabine HC (m)", HC, setHC, "2.20"],
    ["Largeur du passage libre Lp (m)", Lp, setLp, "0.80"],
    ["Hauteur du passage libre (m)", Hp, setHp, "2.00"],
    ["Épaisseur de la voile e (cm)", e, setE, "20"],
    ["Hauteur de course C (m)", C, setC, "19.20"],
  ];

  return (
    <div className="space-y-5">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        1. Prédimensionnement — NF P82-209 / NF P82-208
      </h3>
      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
        Normes appliquées : <strong>NF P82-209</strong> et <strong>NF P82-208</strong>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map(([label, val, set, ph]) => (
          <div key={label}>
            <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
            <input type="number" value={val} onChange={e => set(e.target.value)} placeholder={ph}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        ))}
      </div>
      <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
        <p>Gaine : {LG} m × {PG} m | Cabine : {LC} m × {PC} m × {HC} m</p>
        <p>Voile : e = {e} cm | Course : C = {C} m</p>
        <p>Passage libre : {Lp} m × {Hp} m</p>
      </div>
    </div>
  );
}

// ============================
// ETAPE 2 — Descente des charges
// ============================
function DescenteAscenseur({ predim, data, onChange }) {
  const LC = parseFloat(predim?.LC) || 1.10;
  const PC = parseFloat(predim?.PC) || 1.40;
  const HC = parseFloat(predim?.HC) || 2.20;
  const Lp = parseFloat(predim?.Lp) || 0.80;

  // Surcharge
  const [Q, setQ] = useState(data?.Q || "600");

  // Masses cabine (avec possibilité de modifier)
  const S1_auto = (LC + 2 * Lp) * HC;
  const M1_auto = 11.5 * 1.1 * S1_auto;
  const S2_auto = LC * PC;
  const M2_auto = 70 * S2_auto;
  const S3_auto = LC * PC;
  const M3_auto = 20 * S3_auto;
  const M4_auto = 60 + 60 * LC;
  const M5_auto = 80 + 25 * Lp * 2;
  const M6_auto = 100;
  const M7_auto = 80;
  const M8_auto = 60;

  const [M1, setM1] = useState(data?.M1 || "");
  const [M2, setM2] = useState(data?.M2 || "");
  const [M3, setM3] = useState(data?.M3 || "");
  const [M4, setM4] = useState(data?.M4 || "");
  const [M5, setM5] = useState(data?.M5 || "");
  const [M6, setM6] = useState(data?.M6 || "");
  const [M7, setM7] = useState(data?.M7 || "");
  const [M8, setM8] = useState(data?.M8 || "");
  const [treuil, setTreuil] = useState(data?.treuil || "1200");

  const m1 = parseFloat(M1) || M1_auto;
  const m2 = parseFloat(M2) || M2_auto;
  const m3 = parseFloat(M3) || M3_auto;
  const m4 = parseFloat(M4) || M4_auto;
  const m5 = parseFloat(M5) || M5_auto;
  const m6 = parseFloat(M6) || M6_auto;
  const m7 = parseFloat(M7) || M7_auto;
  const m8 = parseFloat(M8) || M8_auto;
  const q = parseFloat(Q) || 600;
  const tr = parseFloat(treuil) || 1200;

  const PT = m1 + m2 + m3 + m4 + m5 + m6 + m7 + m8;
  const Mp = PT + q / 2;
  const G_daN = PT + Mp + tr;
  const Pu_daN = 1.35 * G_daN + 1.5 * q;
  const Ps_daN = G_daN + q;

  useEffect(() => {
    onChange({ Q, M1, M2, M3, M4, M5, M6, M7, M8, treuil, PT, Mp, G_daN, Pu_daN, Ps_daN });
  }, [Q, M1, M2, M3, M4, M5, M6, M7, M8, treuil]);

  const f = (n, d = 2) => isNaN(n) ? "—" : n.toFixed(d);

  const masses = [
    { label: "M₁ – Cotés cabine", auto: M1_auto, val: M1, set: setM1, note: `S₁ = (LC+2Lp)×HC = (${LC}+2×${Lp})×${HC} = ${f(S1_auto)} m²` },
    { label: "M₂ – Plancher cabine", auto: M2_auto, val: M2, set: setM2, note: `70 daN/m² × ${f(S2_auto)} m²` },
    { label: "M₃ – Toit cabine", auto: M3_auto, val: M3, set: setM3, note: `20 daN/m² × ${f(S3_auto)} m²` },
    { label: "M₄ – Arcade", auto: M4_auto, val: M4, set: setM4, note: `60 + 60×LC = 60 + 60×${LC}` },
    { label: "M₅ – Porte cabine", auto: M5_auto, val: M5, set: setM5, note: `80 + 25×Lp×2` },
    { label: "M₆ – Parachute", auto: M6_auto, val: M6, set: setM6, note: "Prise amortie" },
    { label: "M₇ – Accessoires", auto: M7_auto, val: M7, set: setM7, note: "Forfait" },
    { label: "M₈ – Poulies", auto: M8_auto, val: M8, set: setM8, note: "2 poulies × 30" },
  ];

  return (
    <div className="space-y-5">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">2. Descente des Charges</h3>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Surcharge Q (daN) — nombre de personnes</label>
        <input type="number" value={Q} onChange={e => setQ(e.target.value)} placeholder="600 (8 personnes)"
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <p className="text-xs text-muted-foreground mt-1">75 daN/personne — ex: 8 personnes = 600 daN</p>
      </div>

      <div>
        <p className="font-semibold text-sm mb-3">Masses de la cabine (calculées automatiquement — modifiables) :</p>
        <div className="space-y-3">
          {masses.map(({ label, auto, val, set, note }) => (
            <div key={label} className="flex gap-3 items-start">
              <div className="flex-1">
                <label className="text-xs font-semibold text-foreground">{label}</label>
                <p className="text-xs text-muted-foreground">{note}</p>
              </div>
              <div className="w-32">
                <input type="number" value={val}
                  onChange={e => set(e.target.value)}
                  placeholder={f(auto)} step="0.01"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-right font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" />
                <p className="text-xs text-right text-muted-foreground mt-0.5">daN</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 items-center">
        <label className="text-sm font-semibold flex-1">Treuil + moteur (daN)</label>
        <div className="w-32">
          <input type="number" value={treuil} onChange={e => setTreuil(e.target.value)} placeholder="1200"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-right font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      <div className="bg-primary/10 border border-primary/20 rounded-xl px-5 py-4 text-sm font-mono space-y-1">
        <p>P<sub>T</sub> (poids mort cabine) = M₁+…+M₈ = <strong>{f(PT)} daN</strong></p>
        <p>M<sub>p</sub> (contrepoids) = PT + Q/2 = {f(PT)} + {f(q/2)} = <strong>{f(Mp)} daN</strong></p>
        <p>G = PT + Mp + Treuil = {f(PT)} + {f(Mp)} + {tr} = <strong>{f(G_daN)} daN</strong></p>
        <p className="border-t border-primary/20 pt-1">P<sub>u</sub> = 1,35G + 1,5Q = <strong className="text-primary">{f(Pu_daN)} daN</strong></p>
        <p>P<sub>ser</sub> = G + Q = <strong>{f(Ps_daN)} daN</strong></p>
      </div>
    </div>
  );
}

// ============================
// ETAPE 3 — Dalle machine
// ============================
function DalleMachineAscenseur({ predim, descente, data, onChange }) {
  const LG = parseFloat(predim?.LG) || 1.50;
  const PG = parseFloat(predim?.PG) || 1.70;
  const Pu_cabine = (descente?.Pu_daN || 4948) / 100; // kN

  const [ht, setHt] = useState(data?.ht || "15");
  const [fe, setFe] = useState(data?.fe || "400");

  const h = parseFloat(ht) || 15;
  const fe_val = parseFloat(fe) || 400;
  const d = h - 3; // cm (enrobage 3cm)

  // Charges dalle machine
  const G_dalle = 0.2 * 25; // poids propre ép. 20cm → 5 kN/m² ... mais ici ht variable
  const G_d = (h / 100) * 2500; // daN/m²
  const Q_d = 1000; // inaccessible
  const Pu_d = 1.35 * G_d + 1.5 * Q_d;
  const Ps_d = G_d + Q_d;

  // Calcul dai 2 sens
  const Lx = Math.min(LG, PG);
  const Ly = Math.max(LG, PG);
  const alpha = Lx / Ly;
  const deux_sens = alpha >= 0.4;
  const coefs = interpolate(Math.min(alpha, 1.0));
  const mu_x = deux_sens ? coefs.mx : 1 / 8;
  const mu_y = deux_sens ? coefs.my : 0;

  const Mox = mu_x * Pu_d * Lx * Lx / 100; // daN.m/ml
  const Moy = deux_sens ? mu_y * Mox : 0;
  const Mtx = 0.85 * Mox;
  const Mty = deux_sens ? 0.85 * Moy : 0;
  const Max = 0.5 * Mox;
  const May = deux_sens ? 0.5 * Moy : 0;

  const sigmaS = (fe_val * 10) / 1.15;

  const calcArm = (M_daNm) => {
    if (!M_daNm || M_daNm <= 0 || !d) return null;
    const Mu = M_daNm * 100; // daN.cm (1 daN.m = 100 daN.cm... non: 1 kN.m = 10 000 daN.cm; 1 daN.m = 100 daN.cm)
    const mu = Mu / (100 * d * d * FBC);
    const alfa = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu)));
    const zb = d * (1 - 0.4 * alfa);
    const Ast = Mu / (zb * sigmaS);
    const Amin = 0.23 * (6 + 0.06 * 250) * 100 * d / (fe_val * 10);
    return { mu, alfa, zb, Ast: Math.max(Ast, Amin), Amin };
  };

  const resTx = calcArm(Mtx);
  const resTy = calcArm(Mty);
  const resAx = calcArm(Max);
  const resAy = calcArm(May);

  useEffect(() => {
    onChange({ ht, fe });
  }, [ht, fe]);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  const renderArm = (res, label, color = "green") => {
    if (!res) return null;
    const choix = choixAciers(res.Ast);
    return (
      <div className={`border border-${color}-200 rounded-xl overflow-hidden`}>
        <div className={`bg-${color}-50 px-4 py-2 font-semibold text-sm text-${color}-800`}>{label}</div>
        <div className="p-4 space-y-2">
          <div className="font-mono text-sm space-y-0.5">
            <p>μ = {f(res.mu, 4)} → <span className="font-bold text-primary">Pivot {res.mu <= 0.186 ? "A" : "B"}</span></p>
            <p>z<sub>b</sub> = {f(res.zb, 2)} cm</p>
            <p className="font-bold text-primary">A<sub>st</sub> = {f(res.Ast, 3)} cm²/ml</p>
          </div>
          {choix.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-2">
              {choix.map((c, i) => (
                <div key={i} className="bg-white border border-green-200 rounded-lg px-2 py-1.5 text-center">
                  <p className="font-bold text-green-700 text-sm">{c.n} HA{c.diam}/ml</p>
                  <p className="text-xs text-muted-foreground">A={c.A} cm²</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">3. Dalle Machine</h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Épaisseur dalle h<sub>t</sub> (cm) — min 15 cm</label>
          <div className="flex gap-2 flex-wrap">
            {[15, 18, 20, 22, 25].map(v => (
              <button key={v} onClick={() => setHt(v)}
                className={`px-3 py-1.5 rounded-lg border text-sm font-bold transition-all ${parseInt(ht) === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Acier</label>
          <div className="flex gap-2">
            {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
              <button key={v} onClick={() => setFe(v)}
                className={`px-3 py-1.5 rounded-lg border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
        <p>L<sub>x</sub> = {f(Lx, 2)} m | L<sub>y</sub> = {f(Ly, 2)} m | α = {f(alpha, 3)} → {deux_sens ? "2 sens" : "1 sens"}</p>
        <p>d = h − 3 = {h} − 3 = <strong>{d} cm</strong></p>
        <p>G = {h}/100 × 2500 = {f(G_d, 0)} daN/m² | Q = {Q_d} daN/m²</p>
        <p className="text-primary font-bold">P<sub>u</sub> = 1,35×{f(G_d,0)} + 1,5×{Q_d} = <strong>{f(Pu_d, 0)} daN/m²</strong></p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm font-mono space-y-0.5">
        <p className="font-bold text-blue-800 mb-1">Moments (daN.m/ml) :</p>
        <p>µ<sub>x</sub> = {f(mu_x, 4)} | M<sub>ox</sub> = µ<sub>x</sub>×P<sub>u</sub>×L<sub>x</sub>² = <strong>{f(Mox, 2)}</strong></p>
        {deux_sens && <p>µ<sub>y</sub> = {f(mu_y, 4)} | M<sub>oy</sub> = µ<sub>y</sub>×M<sub>ox</sub> = <strong>{f(Moy, 2)}</strong></p>}
        <p>M<sub>tx</sub> = 0,85×M<sub>ox</sub> = <strong>{f(Mtx, 2)}</strong> | M<sub>ax</sub> = 0,5×M<sub>ox</sub> = <strong>{f(Max, 2)}</strong></p>
        {deux_sens && <p>M<sub>ty</sub> = 0,85×M<sub>oy</sub> = <strong>{f(Mty, 2)}</strong> | M<sub>ay</sub> = 0,5×M<sub>oy</sub> = <strong>{f(May, 2)}</strong></p>}
      </div>

      <div className="space-y-3">
        <p className="font-bold text-sm">Armatures :</p>
        {renderArm(resTx, `En travée suivant Lx — Mtx = ${f(Mtx, 2)} daN.m/ml`, "green")}
        {deux_sens && renderArm(resTy, `En travée suivant Ly — Mty = ${f(Mty, 2)} daN.m/ml`, "green")}
        {renderArm(resAx, `Aux appuis suivant Lx — Max = ${f(Max, 2)} daN.m/ml`, "orange")}
        {deux_sens && renderArm(resAy, `Aux appuis suivant Ly — May = ${f(May, 2)} daN.m/ml`, "orange")}
      </div>
    </div>
  );
}

// ============================
// COMPOSANT PRINCIPAL
// ============================
export default function AscenseurBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree || {};
  const [data, setData] = useState({
    predim: saved.predim || {},
    descente: saved.descente || {},
    dim: saved.dim || {},
  });
  const [activeStage, setActiveStage] = useState("predim");

  const update = (key, val) => {
    setData(prev => {
      const next = { ...prev, [key]: val };
      onSave(key, val);
      return next;
    });
  };

  const hasData = (key) => {
    if (key === "predim") return !!(data.predim?.LG);
    if (key === "descente") return !!(data.descente?.G_daN);
    if (key === "dim") return !!(data.dim?.ht);
    return false;
  };

  return (
    <div className="flex flex-col md:flex-row gap-5">
      <div className="md:w-56 shrink-0 space-y-2">
        {STAGES.map(stage => {
          const isActive = activeStage === stage.key;
          return (
            <button key={stage.key} onClick={() => setActiveStage(stage.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-150 ${isActive ? "bg-primary/5 border-primary/20 shadow-sm" : "border-border bg-card hover:bg-secondary"}`}>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isActive ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}>{stage.num}</span>
              <p className={`text-sm font-semibold leading-tight flex-1 ${isActive ? "text-primary" : "text-foreground"}`}>{stage.label}</p>
              {hasData(stage.key) && !isActive && <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-w-0">
        {activeStage === "predim" && (
          <PredimAscenseur data={data.predim} onChange={v => update("predim", v)} />
        )}
        {activeStage === "descente" && (
          <DescenteAscenseur predim={data.predim} data={data.descente} onChange={v => update("descente", v)} />
        )}
        {activeStage === "dim" && (
          <DalleMachineAscenseur predim={data.predim} descente={data.descente} data={data.dim} onChange={v => update("dim", v)} />
        )}
      </div>
    </div>
  );
}