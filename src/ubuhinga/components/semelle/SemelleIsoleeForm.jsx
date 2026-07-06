import { useState, useEffect } from "react";
import { CheckCircle, Plus, Trash2 } from "lucide-react";

const HA_DIAMS = [10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => +(Math.PI * (d / 10) ** 2 / 4).toFixed(4));

function choixAciers(Ast_cm2) {
  const res = [];
  for (let n = 3; n <= 20; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast_cm2 && A <= Ast_cm2 * 1.8)
        res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 4);
}

function AcierRow({ label, Ast, B_cm }) {
  if (!Ast || Ast <= 0) return null;
  const options = choixAciers(Ast);
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
      <p className="text-xs font-bold text-green-800 mb-2">{label} = {Ast.toFixed(3)} cm²</p>
      <div className="grid grid-cols-2 gap-2">
        {options.map((c, i) => (
          <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-1.5 text-center">
            <p className="font-bold text-green-700 text-sm">{c.n}HA{c.diam}</p>
            <p className="text-xs text-muted-foreground">A={c.A} cm²</p>
            <p className="text-xs text-muted-foreground">st≈{B_cm > 0 ? Math.floor(B_cm / c.n) : "—"} cm</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SemelleIsoleeForm({ data, colonnesRDC, idx, onChange }) {
  const [Nu, setNu] = useState(data?.Nu ?? "");
  const [Ns, setNs] = useState(data?.Ns ?? "");
  const [deltaAdm_val, setDeltaAdm_val] = useState(data?.deltaAdm_val ?? "200");
  const [deltaAdm_unit, setDeltaAdm_unit] = useState(data?.deltaAdm_unit ?? "kPa");
  const [a_col, setACol] = useState(data?.a_col ?? "");
  const [b_col, setBCol] = useState(data?.b_col ?? "");
  const [fc28, setFc28] = useState(data?.fc28 ?? "25");
  const [fe, setFe] = useState(data?.fe ?? "400");
  const [hCol, setHCol] = useState(data?.hCol ?? "");
  const [dxPrime, setDxPrime] = useState(data?.dxPrime ?? "5");
  const [BxUser, setBxUser] = useState(data?.BxUser ?? "");
  const [ByUser, setByUser] = useState(data?.ByUser ?? "");
  const [hSelected, setHSelected] = useState(data?.hSelected ?? "");
  const [fissType, setFissType] = useState(data?.fissType ?? "peu");

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? Number(n).toFixed(d) : "—");

  // Convert δadm to kN/m²
  const deltaAdm_raw = parseFloat(deltaAdm_val) || 0;
  let deltaAdm_kNm2 = deltaAdm_raw;
  if (deltaAdm_unit === "MPa") deltaAdm_kNm2 = deltaAdm_raw * 1000;
  else if (deltaAdm_unit === "bars") deltaAdm_kNm2 = deltaAdm_raw * 100;
  // kPa = kN/m²

  const Nu_kN = parseFloat(Nu) || 0;
  const Ns_kN = parseFloat(Ns) || 0;
  const a_m = (parseFloat(a_col) || 0) / 100;
  const b_m = (parseFloat(b_col) || 0) / 100;
  const fc28_val = parseFloat(fc28) || 25;
  const fe_val = parseFloat(fe) || 400;
  const hCol_m = (parseFloat(hCol) || 0) / 100;
  const dxp = parseFloat(dxPrime) || 5;

  // Step 1: Dimensions
  const A_min = deltaAdm_kNm2 > 0 ? Ns_kN / deltaAdm_kNm2 : 0;
  const Bx_calc = Math.sqrt(A_min);
  const Bx_auto = Math.ceil(Bx_calc * 10) / 10;

  // BxUser et ByUser sont saisis en mètres, on arrondit au 10cm supérieur (0.1m)
  const Bx_m = BxUser ? Math.ceil(parseFloat(BxUser) * 10) / 10 : Bx_auto;
  const By_m = ByUser ? Math.ceil(parseFloat(ByUser) * 10) / 10 : Bx_auto;
  const A_adopted = Bx_m * By_m;
  const A_ok = A_adopted >= A_min;

  const sigma_verif = A_adopted > 0 ? Nu_kN / A_adopted : 0;
  const sigma_ok = sigma_verif <= deltaAdm_kNm2;

  // Step 2: d = min((Bx-a)/4, (By-b)/4)
  const d_from_bx = a_m > 0 ? (Bx_m - a_m) / 4 : 0;
  const d_from_by = b_m > 0 ? (By_m - b_m) / 4 : 0;
  const d_min_m = Math.min(d_from_bx, d_from_by);
  const d_min_cm = Math.ceil(d_min_m * 100);

  // h = dx + dx'
  const h_val = parseFloat(hSelected) || 0;
  const H_total_cm = h_val + dxp;
  const d_eff_cm = h_val; // dx = h chosen
  const d_eff_m = d_eff_cm / 100;

  // Condition rigidité: Dy = H - dy' < Bx - b
  const Dy = H_total_cm - dxp;
  const Bxb = (Bx_m - b_m) * 100;
  const rigidite_ok = Dy < Bxb;

  // Condition non poinçonnement: S ≥ Pu / δadm
  const poids_sem = (Bx_m * By_m * (H_total_cm / 100) + a_m * b_m * hCol_m) * 25;
  const Pu_total = Nu_kN + poids_sem;
  const Pserv_total = Ns_kN + poids_sem;
  const S_requis = deltaAdm_kNm2 > 0 ? Pu_total / deltaAdm_kNm2 : 0;
  const poinc_ok = A_adopted >= S_requis;

  // Armatures lits inférieurs : Ax = Pu(Bx-a)/(8*d*δst)
  const ft28 = 0.6 + 0.06 * fc28_val;
  const eta = 1.6; // HA
  const sigmaS_peu = (fe_val * 10) / 1.15; // bars
  const sigmaS_prej = Math.max((2 / 3) * fe_val * 10, 110 * Math.sqrt(eta * ft28)); // bars
  const sigmaS = fissType === "peu" ? sigmaS_peu : sigmaS_prej;
  const sigmaS_kNm2 = sigmaS * 100; // bars → kN/m²

  const Ax_inf = d_eff_m > 0 && (Bx_m - a_m) > 0 ? (Pu_total * (Bx_m - a_m)) / (8 * d_eff_m * sigmaS_kNm2) * 10000 : null;
  const Ay_inf = d_eff_m > 0 && (By_m - b_m) > 0 ? (Pu_total * (By_m - b_m)) / (8 * d_eff_m * sigmaS_kNm2) * 10000 : null;

  // Lits supérieurs: avec Pserv
  const Ax_sup = d_eff_m > 0 && (Bx_m - a_m) > 0 ? (Pserv_total * (Bx_m - a_m)) / (8 * d_eff_m * sigmaS_kNm2) * 10000 : null;
  const Ay_sup = d_eff_m > 0 && (By_m - b_m) > 0 ? (Pserv_total * (By_m - b_m)) / (8 * d_eff_m * sigmaS_kNm2) * 10000 : null;

  useEffect(() => {
    onChange({ Nu, Ns, deltaAdm_val, deltaAdm_unit, a_col, b_col, fc28, fe, hCol, dxPrime, BxUser, ByUser, hSelected, fissType });
  }, [Nu, Ns, deltaAdm_val, deltaAdm_unit, a_col, b_col, fc28, fe, hCol, dxPrime, BxUser, ByUser, hSelected, fissType]);

  const h_options = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80];

  // Popuate from colonnes
  const handleSelectColonne = (col) => {
    setNu(col.Nu || "");
    setNs(col.Ns || "");
    if (col.a) setACol(String(col.a));
    if (col.b) setBCol(String(col.b));
  };

  return (
    <div className="space-y-5">
      {/* Sélection colonne RDC */}
      {colonnesRDC?.length > 0 && (
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">Colonne RDC (optionnel)</label>
          <select onChange={e => {
            const c = colonnesRDC[parseInt(e.target.value)];
            if (c) handleSelectColonne(c);
          }} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">-- Choisir une colonne --</option>
            {colonnesRDC.map((c, i) => (
              <option key={i} value={i}>
                {c.nom || `Colonne ${i + 1}`} — Nu={c.Nu} kN | Ns={c.Ns} kN
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Données de base */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">N<sub>u</sub> (kN) *</label>
          <input type="number" value={Nu} onChange={e => setNu(e.target.value)} placeholder="ex: 879"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">N<sub>ser</sub> (kN) *</label>
          <input type="number" value={Ns} onChange={e => setNs(e.target.value)} placeholder="ex: 636"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">a — côté poteau (cm)</label>
          <input type="number" value={a_col} onChange={e => setACol(e.target.value)} placeholder="ex: 25"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">b — côté poteau (cm)</label>
          <input type="number" value={b_col} onChange={e => setBCol(e.target.value)} placeholder="ex: 25"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">f<sub>c28</sub> (MPa)</label>
          <input type="number" value={fc28} onChange={e => setFc28(e.target.value)} placeholder="25"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Hauteur demi-colonne (cm)</label>
          <input type="number" value={hCol} onChange={e => setHCol(e.target.value)} placeholder="ex: 150"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      {/* δadm */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">δ<sub>adm</sub> *</label>
        <div className="flex gap-2">
          <input type="number" value={deltaAdm_val} onChange={e => setDeltaAdm_val(e.target.value)} placeholder="ex: 200"
            className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <select value={deltaAdm_unit} onChange={e => setDeltaAdm_unit(e.target.value)}
            className="w-24 px-2 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none">
            <option value="kPa">kPa</option>
            <option value="MPa">MPa</option>
            <option value="bars">bars</option>
          </select>
        </div>
        {deltaAdm_kNm2 > 0 && <p className="text-xs text-muted-foreground mt-1 font-mono">= {f(deltaAdm_kNm2, 2)} kN/m²</p>}
      </div>

      {/* Acier */}
      <div className="flex gap-2">
        {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
          <button key={v} onClick={() => setFe(v)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
        <div className="ml-4 flex gap-2">
          {[["Peu préjudiciable", "peu"], ["Préjudiciable", "prej"]].map(([nom, v]) => (
            <button key={v} onClick={() => setFissType(v)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${fissType === v ? "bg-accent text-white border-accent" : "border-border hover:bg-secondary"}`}>{nom}</button>
          ))}
        </div>
      </div>

      {/* ÉTAPE 1 : Dimensions */}
      {A_min > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p className="font-bold text-foreground mb-2">📐 Calcul des dimensions</p>
          <p>A ≥ N<sub>ser</sub>/δ<sub>adm</sub> = {f(Ns_kN,2)} / {f(deltaAdm_kNm2,2)} = <strong>{f(A_min,4)} m²</strong></p>
          <p>B<sub>x</sub> = B<sub>y</sub> = √A = <strong>{f(Bx_calc,3)} m</strong> → arrondi : <strong className="text-primary">{f(Bx_auto,2)} m</strong></p>
          <div className="mt-2 border-t border-border pt-2 grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground">B<sub>x</sub> modifiable (m)</label>
              <input type="number" value={BxUser} onChange={e => setBxUser(e.target.value)} placeholder={f(Bx_auto,2)}
                className="w-full px-2 py-1 rounded border border-border bg-background text-xs mt-0.5 focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">B<sub>y</sub> modifiable (m)</label>
              <input type="number" value={ByUser} onChange={e => setByUser(e.target.value)} placeholder={f(Bx_auto,2)}
                className="w-full px-2 py-1 rounded border border-border bg-background text-xs mt-0.5 focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <p className={`mt-1 font-bold ${A_ok ? "text-green-700" : "text-red-700"}`}>
            A adopté = {f(A_adopted,4)} m² {A_ok ? "≥ A_min ✔" : "< A_min ✗ — augmenter Bx ou By"}
          </p>
          <p className={`font-bold ${sigma_ok ? "text-green-700" : "text-red-700"}`}>
            Vérif : N<sub>u</sub>/(B<sub>x</sub>×B<sub>y</sub>) = {f(sigma_verif,2)} kN/m² {sigma_ok ? "≤ δadm ✔" : "> δadm ✗"}
          </p>
        </div>
      )}

      {/* ÉTAPE 2 : Hauteur */}
      {A_min > 0 && a_m > 0 && b_m > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p className="font-bold text-foreground mb-1">📏 Hauteur de la semelle</p>
          <p>d = min[(B<sub>x</sub>−a)/4 ; (B<sub>y</sub>−b)/4]</p>
          <p>= min[({f(Bx_m,2)}−{f(a_m,2)})/4 ; ({f(By_m,2)}−{f(b_m,2)})/4]</p>
          <p>= min[{f(d_from_bx*100,1)} cm ; {f(d_from_by*100,1)} cm] → d<sub>min</sub> = <strong>{d_min_cm} cm</strong></p>
        </div>
      )}

      {A_min > 0 && d_min_cm > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground block">Adopter d<sub>x</sub> = h (cm) ≥ {d_min_cm} cm</label>
          <div className="flex gap-2 flex-wrap">
            {h_options.filter(v => v >= d_min_cm).map(v => (
              <button key={v} onClick={() => setHSelected(v)}
                className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${hSelected == v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-muted-foreground">d<sub>x</sub>' = </span>
            <input type="number" value={dxPrime} onChange={e => setDxPrime(e.target.value)} className="w-16 px-2 py-1 rounded border border-border bg-background text-xs focus:outline-none" />
            <span className="text-xs text-muted-foreground">cm</span>
          </div>
          {h_val > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm font-mono mt-1">
              <p>H = d<sub>x</sub> + d<sub>x</sub>' = {h_val} + {dxp} = <strong className="text-primary">{H_total_cm} cm = {f(H_total_cm/100,2)} m</strong></p>
              <p className="mt-1 font-bold text-blue-800">Semelle de {f(Bx_m,2)} m × {f(By_m,2)} m × {f(H_total_cm/100,2)} m</p>
            </div>
          )}
        </div>
      )}

      {h_val > 0 && (
        <div className="space-y-3">
          {/* Rigidité */}
          <div className={`rounded-xl px-4 py-3 border text-sm font-mono space-y-1 ${rigidite_ok ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200"}`}>
            <p className="font-bold">Condition de rigidité</p>
            <p>D<sub>y</sub> = H − d<sub>y</sub>' = {H_total_cm} − {dxp} = <strong>{Dy} cm</strong></p>
            <p>B<sub>x</sub> − b = {f(Bx_m*100,0)} − {f(b_m*100,0)} = <strong>{f(Bxb,0)} cm</strong></p>
            <p className={`font-bold ${rigidite_ok ? "text-green-700" : "text-orange-700"}`}>
              D<sub>y</sub>={Dy} cm {rigidite_ok ? "<" : "≥"} {f(Bxb,0)} cm → {rigidite_ok ? "✔ OK" : "⚠️ Augmenter la base"}
            </p>
          </div>

          {/* Non poinçonnement */}
          <div className={`rounded-xl px-4 py-3 border text-sm font-mono space-y-1 ${poinc_ok ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
            <p className="font-bold">Condition de non poinçonnement : S ≥ P<sub>u</sub>/δ<sub>adm</sub></p>
            <p>Poids semelle = ({f(Bx_m,2)}×{f(By_m,2)}×{f(H_total_cm/100,2)} + {f(a_m,2)}×{f(b_m,2)}×{f(hCol_m,2)}) × 25 = <strong>{f(poids_sem,2)} kN</strong></p>
            <p>P<sub>serv</sub> = N<sub>u</sub> + poids = {f(Nu_kN,2)} + {f(poids_sem,2)} = <strong>{f(Pu_total,2)} kN</strong></p>
            <p>S = {f(A_adopted,4)} m² | P<sub>u</sub>/δ<sub>adm</sub> = {f(Pu_total,2)}/{f(deltaAdm_kNm2,2)} = <strong>{f(S_requis,4)} m²</strong></p>
            <p className={`font-bold ${poinc_ok ? "text-green-700" : "text-red-700"}`}>
              {poinc_ok ? "✔ S ≥ Pu/δadm — OK" : "✗ Insuffisant — augmenter Bx/By"}
            </p>
          </div>

          {/* Armatures */}
          {Ax_inf !== null && (
            <div className="space-y-3">
              <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
                <p className="font-bold text-foreground mb-1">⚙️ Fissuration : {fissType === "peu" ? "peu préjudiciable" : "préjudiciable"}</p>
                {fissType === "peu" && <p>δ<sub>st</sub> = f<sub>e</sub>/γ<sub>s</sub> = {fe_val*10}/1.15 = <strong>{f(sigmaS_peu,2)} bars = {f(sigmaS_peu/10,2)} MPa</strong></p>}
                {fissType === "prej" && (
                  <>
                    <p>f<sub>t28</sub> = 0.6 + 0.06×{fc28_val} = <strong>{f(ft28,3)} MPa</strong></p>
                    <p>δ<sub>st</sub> = max(2/3×{fe_val*10} ; 110√({eta}×{f(ft28,3)})) = max({f(2/3*fe_val*10,1)} ; {f(110*Math.sqrt(eta*ft28),1)}) = <strong>{f(sigmaS_prej,2)} bars</strong></p>
                  </>
                )}
              </div>

              <p className="text-sm font-bold text-foreground">🔩 Lits inférieurs (P<sub>u</sub>)</p>
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
                <p>A<sub>x</sub> = P<sub>u</sub>(B<sub>x</sub>−a)/(8·d·δ<sub>st</sub>) = {f(Pu_total,2)}×({f(Bx_m,2)}−{f(a_m,2)})/(8×{f(d_eff_m,3)}×{f(sigmaS_kNm2,0)})</p>
                <p className="text-primary font-bold">A<sub>x</sub> = <strong>{f(Ax_inf,3)} cm²</strong></p>
                <p>A<sub>y</sub> = P<sub>u</sub>(B<sub>y</sub>−b)/(8·d·δ<sub>st</sub>)</p>
                <p className="text-primary font-bold">A<sub>y</sub> = <strong>{f(Ay_inf,3)} cm²</strong></p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <AcierRow label="Ax (sens Bx)" Ast={Ax_inf} B_cm={Bx_m * 100} />
                <AcierRow label="Ay (sens By)" Ast={Ay_inf} B_cm={By_m * 100} />
              </div>

              <p className="text-sm font-bold text-foreground mt-2">🔩 Lits supérieurs (P<sub>s</sub>)</p>
              <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 text-sm font-mono space-y-1">
                <p>P<sub>s</sub> = N<sub>ser</sub> + poids = {f(Ns_kN,2)} + {f(poids_sem,2)} = <strong>{f(Pserv_total,2)} kN</strong></p>
                <p className="text-accent font-bold">A<sub>x</sub> = <strong>{f(Ax_sup,3)} cm²</strong></p>
                <p className="text-accent font-bold">A<sub>y</sub> = <strong>{f(Ay_sup,3)} cm²</strong></p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <AcierRow label="Ax sup" Ast={Ax_sup} B_cm={Bx_m * 100} />
                <AcierRow label="Ay sup" Ast={Ay_sup} B_cm={By_m * 100} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}