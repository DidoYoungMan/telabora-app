import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";

const HA_DIAMS = [10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => +(Math.PI * (d / 10) ** 2 / 4).toFixed(4));

function choixAciers(Ast) {
  const res = [];
  for (let n = 2; n <= 20; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.8) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 4);
}

function AcierSelector({ label, Ast, L_cm }) {
  if (!Ast || Ast <= 0) return null;
  const choices = choixAciers(Ast);
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
      <p className="text-xs font-bold text-green-800 mb-2">{label} = {Ast.toFixed(3)} cm²</p>
      <div className="grid grid-cols-2 gap-2">
        {choices.map((c, i) => (
          <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-1.5 text-center text-xs">
            <p className="font-bold text-green-700">{c.n}HA{c.diam}</p>
            <p className="text-muted-foreground">A={c.A} cm²</p>
            <p className="text-muted-foreground">st≈{L_cm > 0 ? Math.floor(L_cm / c.n) : "—"} cm</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SemelleFilanteForm({ data, colonnesRDC, onChange }) {
  const [colonnesSelected, setColonnesSelected] = useState(data?.colonnesSelected || []);
  const [Gtot_user, setGtotUser] = useState(data?.Gtot_user || "");
  const [Qtot_user, setQtotUser] = useState(data?.Qtot_user || "");
  const [deltaAdm_val, setDeltaAdm_val] = useState(data?.deltaAdm_val || "200");
  const [deltaAdm_unit, setDeltaAdm_unit] = useState(data?.deltaAdm_unit || "kPa");
  const [profondeur, setProfondeur] = useState(data?.profondeur || "");
  const [l_fil, setLFil] = useState(data?.l_fil || "");
  const [a_col, setACol] = useState(data?.a_col || "");
  const [b_col, setBCol] = useState(data?.b_col || "");
  const [fc28, setFc28] = useState(data?.fc28 || "25");
  const [fe, setFe] = useState(data?.fe || "400");
  const [BSelected, setBSelected] = useState(data?.BSelected || "");
  const [hSelected, setHSelected] = useState(data?.hSelected || "");
  const [nTravees, setNTravees] = useState(data?.nTravees || "1");
  const [typeAppui, setTypeAppui] = useState(data?.typeAppui || "simple");
  const [fissType, setFissType] = useState(data?.fissType || "peu");

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? Number(n).toFixed(d) : "—");

  // δadm en kN/m²
  const deltaAdm_raw = parseFloat(deltaAdm_val) || 0;
  let deltaAdm = deltaAdm_raw;
  if (deltaAdm_unit === "MPa") deltaAdm = deltaAdm_raw * 1000;
  else if (deltaAdm_unit === "bars") deltaAdm = deltaAdm_raw * 100;

  const l = parseFloat(l_fil) || 0;
  const a_m = (parseFloat(a_col) || 0) / 100;
  const b_m = (parseFloat(b_col) || 0) / 100;
  const fc28_val = parseFloat(fc28) || 25;
  const fe_val = parseFloat(fe) || 400;

  // Gtot et Qtot (saisie manuelle ou somme colonnes)
  const Gtot_auto = colonnesSelected.reduce((s, c) => s + (parseFloat(c.G) || 0), 0);
  const Qtot_auto = colonnesSelected.reduce((s, c) => s + (parseFloat(c.Q) || 0), 0);
  const Gtot_base = Gtot_user ? parseFloat(Gtot_user) : Gtot_auto;
  const Qtot = Qtot_user ? parseFloat(Qtot_user) : Qtot_auto;
  const G_semelle = 0.1 * Gtot_base;
  const Gtot = Gtot_base + G_semelle;

  // L = l + B
  const B = parseFloat(BSelected) || 0;
  const L_total = l + B;

  // Résoudre: (Gtot+Qtot)/(B × L_total) ≤ δadm
  // (Gtot+Qtot)/(B × (l+B)) = δadm → B²×δadm + B×l×δadm - (Gtot+Qtot) = 0
  const GQ = Gtot + Qtot;
  const disc = (l * deltaAdm) ** 2 + 4 * deltaAdm * GQ;
  const B_neg = (-(l * deltaAdm) - Math.sqrt(disc)) / (2 * deltaAdm);
  const B_pos = (-(l * deltaAdm) + Math.sqrt(disc)) / (2 * deltaAdm);
  const B_min = B_pos > 0 ? B_pos : 0;
  const B_arrondi = Math.ceil(B_min * 10) / 10;

  // h ≥ (B - b)/4 + 0.05
  const h_min_m = B > 0 && b_m > 0 ? (B - b_m) / 4 + 0.05 : 0;
  const h_min_cm = Math.ceil(h_min_m * 100 / 5) * 5;

  const h = parseFloat(hSelected) || 0;
  const d = h - 5; // d = h - 5cm

  // Ferraillage ELU
  const Pu_ml = L_total > 0 ? (1.35 * Gtot + 1.5 * Qtot) / L_total : 0;
  const Ps_ml = L_total > 0 ? (Gtot + Qtot) / L_total : 0;

  const ft28 = 0.6 + 0.06 * fc28_val;
  const eta = 1.6;
  const sigmaS_peu = (fe_val * 10) / 1.15;
  const sigmaS_prej = Math.max((2 / 3) * fe_val * 10, 110 * Math.sqrt(eta * ft28));
  const sigmaS = fissType === "peu" ? sigmaS_peu : sigmaS_prej;
  const sigmaS_kNm2 = sigmaS * 100;

  const d_m = d / 100;
  const As_u = d_m > 0 && B > 0 && b_m > 0 ? (Pu_ml * (B - b_m)) / (8 * d_m * sigmaS_kNm2) * 10000 : null;
  const As_s = d_m > 0 && B > 0 && b_m > 0 ? (Ps_ml * (B - b_m)) / (8 * d_m * sigmaS_kNm2) * 10000 : null;

  // A_min
  const bo = 1.0; // 1ml
  const A_min_BAEL = fe_val > 0 && d_m > 0 ? (0.23 * ft28 * bo * d_m) / (fe_val / 1000) * 10000 : 0;
  const As_u_final = As_u !== null ? Math.max(As_u, A_min_BAEL) : null;
  const As_s_final = As_s !== null ? Math.max(As_s, A_min_BAEL) : null;
  const Ar_u = As_u_final !== null ? (As_u_final / 4) * (B > 0 ? B * 100 : 1) : null;
  const Ar_s = As_s_final !== null ? (As_s_final / 4) * (B > 0 ? B * 100 : 1) : null;

  // Nervure (poutre de rigidité)
  const b_nerv = a_m * 100 + 10; // en cm
  const Lmax = l; // grande travée
  const h_nerv_min = Lmax > 0 ? Math.ceil(Lmax / 9 * 100) : 0;
  const h_nerv_max = Lmax > 0 ? Math.floor(Lmax / 6 * 100) : 0;

  // Vérification portance avec poids exact
  const G_semelle_exact = B > 0 && h > 0 ? B * (L_total) * (h / 100) * 25 : 0;
  const G_total_exact = Gtot_base + G_semelle_exact;
  const delta_necessaire = L_total > 0 && B > 0 ? (G_total_exact + Qtot) / (B * L_total) : 0;
  const portance_ok = delta_necessaire <= deltaAdm;

  useEffect(() => {
    onChange({ colonnesSelected, Gtot_user, Qtot_user, deltaAdm_val, deltaAdm_unit, profondeur, l_fil, a_col, b_col, fc28, fe, BSelected, hSelected, nTravees, typeAppui, fissType });
  }, [colonnesSelected, Gtot_user, Qtot_user, deltaAdm_val, deltaAdm_unit, profondeur, l_fil, a_col, b_col, fc28, fe, BSelected, hSelected, nTravees, typeAppui, fissType]);

  const addColonne = () => {
    setColonnesSelected(prev => [...prev, { nom: `Col ${prev.length + 1}`, G: "", Q: "", a: "", b: "" }]);
  };

  const updateColonne = (i, field, val) => {
    setColonnesSelected(prev => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: val };
      return next;
    });
  };

  const removeColonne = (i) => setColonnesSelected(prev => prev.filter((_, j) => j !== i));

  const h_options = [];
  for (let v = h_min_cm; v <= h_min_cm + 60; v += 5) h_options.push(v);

  const B_options = [];
  for (let v = Math.ceil(B_min * 10) / 10; v <= B_min + 1.5; v = Math.round((v + 0.1) * 10) / 10) B_options.push(+v.toFixed(1));

  return (
    <div className="space-y-5">
      {/* Colonnes de la semelle */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Colonnes sur cette semelle</label>
          <button onClick={addColonne} className="flex items-center gap-1 text-xs text-primary font-semibold hover:underline">
            <Plus className="w-3 h-3" /> Ajouter
          </button>
        </div>
        {colonnesSelected.map((col, i) => (
          <div key={i} className="grid grid-cols-5 gap-2 mb-2 items-center">
            <input value={col.nom} onChange={e => updateColonne(i, "nom", e.target.value)} placeholder="Nom"
              className="px-2 py-1.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary" />
            <input type="number" value={col.G} onChange={e => updateColonne(i, "G", e.target.value)} placeholder="G (kN)"
              className="px-2 py-1.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary" />
            <input type="number" value={col.Q} onChange={e => updateColonne(i, "Q", e.target.value)} placeholder="Q (kN)"
              className="px-2 py-1.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary" />
            <input type="number" value={col.a} onChange={e => updateColonne(i, "a", e.target.value)} placeholder="a (cm)"
              className="px-2 py-1.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary" />
            <button onClick={() => removeColonne(i)} className="w-7 h-7 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
        {colonnesSelected.length > 0 && (
          <div className="bg-secondary/30 rounded-lg px-3 py-2 text-xs font-mono">
            G<sub>tot,auto</sub> = {f(Gtot_auto,2)} kN | Q<sub>tot,auto</sub> = {f(Qtot_auto,2)} kN
          </div>
        )}
      </div>

      {/* Charges globales */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">G<sub>tot</sub> total (kN) — modifiable</label>
          <input type="number" value={Gtot_user} onChange={e => setGtotUser(e.target.value)} placeholder={f(Gtot_auto,2)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Q<sub>tot</sub> total (kN) — modifiable</label>
          <input type="number" value={Qtot_user} onChange={e => setQtotUser(e.target.value)} placeholder={f(Qtot_auto,2)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">L — longueur semelle (m)</label>
          <input type="number" value={l_fil} onChange={e => setLFil(e.target.value)} placeholder="ex: 9"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Profondeur (m)</label>
          <input type="number" value={profondeur} onChange={e => setProfondeur(e.target.value)} placeholder="ex: 1.5"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">a — petite dim. colonne (cm)</label>
          <input type="number" value={a_col} onChange={e => setACol(e.target.value)} placeholder="ex: 30"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">b — grande dim. colonne (cm)</label>
          <input type="number" value={b_col} onChange={e => setBCol(e.target.value)} placeholder="ex: 40"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">f<sub>c28</sub> (MPa)</label>
          <input type="number" value={fc28} onChange={e => setFc28(e.target.value)} placeholder="25"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      {/* δadm */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">δ<sub>adm</sub></label>
        <div className="flex gap-2">
          <input type="number" value={deltaAdm_val} onChange={e => setDeltaAdm_val(e.target.value)} placeholder="200"
            className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <select value={deltaAdm_unit} onChange={e => setDeltaAdm_unit(e.target.value)}
            className="w-24 px-2 py-2 rounded-lg border border-border bg-background text-sm">
            <option value="kPa">kPa</option>
            <option value="MPa">MPa</option>
            <option value="bars">bars</option>
          </select>
        </div>
      </div>

      {/* Acier */}
      <div className="flex gap-2 flex-wrap">
        {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
          <button key={v} onClick={() => setFe(v)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
        {[["Peu préjudiciable", "peu"], ["Préjudiciable", "prej"]].map(([nom, v]) => (
          <button key={v} onClick={() => setFissType(v)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${fissType === v ? "bg-accent text-white border-accent" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
      </div>

      {/* CALCUL DIMENSIONS */}
      {GQ > 0 && l > 0 && deltaAdm > 0 && (
        <div className="space-y-3">
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">📐 Calcul de B</p>
            <p>G<sub>semelle</sub> = 10% × G<sub>tot</sub> = 0.1 × {f(Gtot_base,2)} = <strong>{f(G_semelle,2)} kN</strong></p>
            <p>G<sub>total</sub> = {f(Gtot_base,2)} + {f(G_semelle,2)} = <strong>{f(Gtot,2)} kN</strong> | Q<sub>total</sub> = <strong>{f(Qtot,2)} kN</strong></p>
            <p>L = l + B = {l} + B</p>
            <p>Équation : δ<sub>adm</sub>·B² + l·δ<sub>adm</sub>·B − (G+Q) = 0</p>
            <p>{f(deltaAdm,0)}·B² + {f(l*deltaAdm,0)}·B − {f(GQ,0)} = 0</p>
            <p>Discriminant Δ = (l·δ)² + 4·δ·(G+Q) = {f(disc,2)}</p>
            <p>B₋ = {f(B_neg,3)} m (rejeté) | B₊ = <strong>{f(B_pos,3)} m</strong></p>
            <p>→ Adopter B = <strong className="text-primary">{f(B_arrondi,2)} m</strong></p>
          </div>

          {/* Choix B */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1">Adopter B (m) ≥ {f(B_arrondi,2)} m</label>
            <div className="flex gap-2 flex-wrap">
              {B_options.slice(0,8).map(v => (
                <button key={v} onClick={() => setBSelected(String(v))}
                  className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${parseFloat(BSelected) === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
              ))}
            </div>
          </div>

          {B > 0 && b_m > 0 && (
            <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
              <p className="font-bold text-foreground mb-1">📏 Hauteur</p>
              <p>h ≥ (B − b)/4 + 5 = ({f(B,2)} − {f(b_m,2)})/4 + 0.05 = <strong>{f(h_min_m*100,1)} cm</strong></p>
              <p>→ h<sub>min</sub> = <strong>{h_min_cm} cm</strong></p>
            </div>
          )}

          {B > 0 && h_min_cm > 0 && (
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">Adopter h (cm) ≥ {h_min_cm} cm</label>
              <div className="flex gap-2 flex-wrap">
                {h_options.slice(0, 10).map(v => (
                  <button key={v} onClick={() => setHSelected(String(v))}
                    className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${hSelected == v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
                ))}
              </div>
            </div>
          )}

          {B > 0 && h > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm font-mono">
              <p className="font-bold text-blue-800">Semelle de B={f(B,2)} m × L={f(L_total,2)} m × h={h} cm</p>
              <p>d = h − 5 = <strong>{d} cm</strong> | P<sub>u/ml</sub> = <strong>{f(Pu_ml,3)} kN/ml</strong></p>
            </div>
          )}

          {/* Ferraillage ELU */}
          {As_u_final !== null && (
            <div className="space-y-3">
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
                <p className="font-bold">🔩 Ferraillage ELU — Nappe inférieure</p>
                <p>P<sub>u</sub> = (1.35×{f(Gtot,2)} + 1.5×{f(Qtot,2)}) / {f(L_total,2)} = <strong>{f(Pu_ml,3)} kN/ml</strong></p>
                <p>A<sub>s</sub> = P<sub>u</sub>(B−b)/(8·d·δ<sub>st</sub>) = {f(As_u,3)} cm²</p>
                <p>A<sub>min</sub> = 0.23·f<sub>t28</sub>·b₀·d/f<sub>e</sub> = <strong>{f(A_min_BAEL,3)} cm²</strong></p>
                <p className="text-primary font-bold text-base">A<sub>s</sub> retenu = <strong>{f(As_u_final,3)} cm²/ml</strong></p>
                <p>A<sub>r</sub> = A<sub>s</sub>/4 × B = {f(As_u_final,3)}/4 × {f(B*100,0)} = <strong>{f(Ar_u,3)} cm²</strong></p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <AcierSelector label="As (nappe inf)" Ast={As_u_final} L_cm={L_total * 100} />
                <AcierSelector label="Ar répartition" Ast={Ar_u} L_cm={B * 100} />
              </div>

              <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 text-sm font-mono space-y-1">
                <p className="font-bold">🔩 Ferraillage ELS — Nappe supérieure</p>
                <p>P<sub>s</sub> = ({f(Gtot,2)} + {f(Qtot,2)}) / {f(L_total,2)} = <strong>{f(Ps_ml,3)} kN/ml</strong></p>
                <p className="text-accent font-bold text-base">A<sub>s</sub> retenu = <strong>{f(As_s_final,3)} cm²/ml</strong></p>
                <p>A<sub>r</sub> = <strong>{f(Ar_s,3)} cm²</strong></p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <AcierSelector label="As (nappe sup)" Ast={As_s_final} L_cm={L_total * 100} />
                <AcierSelector label="Ar répartition sup" Ast={Ar_s} L_cm={B * 100} />
              </div>
            </div>
          )}

          {/* NERVURE */}
          {B > 0 && a_m > 0 && (
            <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
              <p className="font-bold text-foreground mb-1">🏗️ Nervure (Poutre de rigidité)</p>
              <p>b = côté poteau + 10 cm = {f(a_m*100,0)} + 10 = <strong>{b_nerv} cm</strong></p>
              {Lmax > 0 && (
                <>
                  <p>L/9 ≤ h ≤ L/6 : <strong>{h_nerv_min} cm ≤ h ≤ {h_nerv_max} cm</strong></p>
                  <div className="flex gap-2 flex-wrap mt-1">
                    {Array.from({ length: Math.floor((h_nerv_max - h_nerv_min) / 5) + 1 }, (_, i) => h_nerv_min + i * 5).map(v => (
                      <span key={v} className="px-2 py-1 rounded-lg bg-card border border-border text-xs font-bold">{v} cm</span>
                    ))}
                  </div>
                </>
              )}
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Nb travées</label>
                  <select value={nTravees} onChange={e => setNTravees(e.target.value)} className="w-full px-2 py-1 rounded border border-border bg-background text-xs mt-0.5">
                    {[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Type appuis</label>
                  <select value={typeAppui} onChange={e => setTypeAppui(e.target.value)} className="w-full px-2 py-1 rounded border border-border bg-background text-xs mt-0.5">
                    <option value="simple">Simples</option>
                    <option value="encastre">Encastrés</option>
                    <option value="mixte">Mixte</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Vérification portance */}
          {B > 0 && h > 0 && (
            <div className={`rounded-xl px-4 py-3 border text-sm font-mono space-y-1 ${portance_ok ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
              <p className="font-bold">Vérification portance du sol (poids exact)</p>
              <p>G<sub>semelle</sub> = B×L×h×25 = {f(B,2)}×{f(L_total,2)}×{f(h/100,2)}×25 = <strong>{f(G_semelle_exact,2)} kN</strong></p>
              <p>G<sub>total</sub> = {f(Gtot_base,2)} + {f(G_semelle_exact,2)} = <strong>{f(G_total_exact,2)} kN</strong></p>
              <p>δ<sub>néc</sub> = (G<sub>total</sub>+Q)/(B×L) = ({f(G_total_exact,2)}+{f(Qtot,2)}) / ({f(B,2)}×{f(L_total,2)}) = <strong>{f(delta_necessaire,2)} kN/m²</strong></p>
              <p className={`font-bold ${portance_ok ? "text-green-700" : "text-red-700"}`}>
                {portance_ok ? `✔ δnéc=${f(delta_necessaire,2)} ≤ δadm=${f(deltaAdm,2)} kN/m² — OK` : `✗ Retour dans les dimensions — augmenter B`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}