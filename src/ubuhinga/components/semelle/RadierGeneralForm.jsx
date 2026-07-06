import { useState, useEffect } from "react";

const HA_DIAMS = [10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => +(Math.PI * (d / 10) ** 2 / 4).toFixed(4));
const FBC = 141.67;

function choixAciers(Ast) {
  const res = [];
  for (let n = 4; n <= 20; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.8) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 4);
}

export default function RadierGeneralForm({ data, onChange }) {
  const [Lmax, setLmax] = useState(data?.Lmax || "");
  const [Lmax_perp, setLmaxPerp] = useState(data?.Lmax_perp || "");
  const [Lx, setLx] = useState(data?.Lx || "");
  const [Ly, setLy] = useState(data?.Ly || "");
  const [b_poteau, setBPoteau] = useState(data?.b_poteau || "40");
  const [Nu, setNu] = useState(data?.Nu || "");
  const [Ns, setNs] = useState(data?.Ns || "");
  const [fc28, setFc28] = useState(data?.fc28 || "25");
  const [fe, setFe] = useState(data?.fe || "400");
  const [K_sol, setKSol] = useState(data?.K_sol || "40");
  const [hr_selected, setHrSelected] = useState(data?.hr_selected || "");
  const [hd_selected, setHdSelected] = useState(data?.hd_selected || "");

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? Number(n).toFixed(d) : "—");

  const Lmax_m = parseFloat(Lmax) || 0;
  const Lmax_perp_m = parseFloat(Lmax_perp) || 0;
  const lx = parseFloat(Lx) || 0;
  const ly = parseFloat(Ly) || 0;
  const b_m = (parseFloat(b_poteau) || 40) / 100;
  const Nu_kN = parseFloat(Nu) || 0;
  const Ns_kN = parseFloat(Ns) || 0;
  const fc28_val = parseFloat(fc28) || 25;
  const fe_val = parseFloat(fe) || 400;
  const K = parseFloat(K_sol) || 40; // MPa
  const Evj = 10819; // MPa

  // PRÉDIMENSIONNEMENT NERVURE
  // Condition 1 : forfaitaire hmin ≥ 25cm
  const hr_forfait_min = Lmax_m > 0 ? Math.ceil(Lmax_m * 100 / 12) : 25;
  const hr_forfait_max = Lmax_m > 0 ? Math.ceil(Lmax_m * 100 / 8) : 25;

  // Condition 2 : longueur élastique Le = [4EI/(K*b)]^(1/4) ≥ 2*Lmax/π
  // hr ≥ [2/π*Lmax]^(4/3) * K / Evj
  const hr_elastic_m = Lmax_m > 0 ? Math.pow((2 / Math.PI * Lmax_m), 4 / 3) * Math.sqrt(K / Evj) : 0;
  const hr_elastic_cm = Math.ceil(hr_elastic_m * 100);

  // Choix final hr
  const hr_min_cm = Math.max(25, hr_forfait_min, hr_elastic_cm);

  // ÉPAISSEUR DALLE du radier
  const hd_min_cm = Lmax_perp_m > 0 ? Math.max(25, Math.ceil(Lmax_perp_m * 100 / 20)) : 25;

  const hr = parseFloat(hr_selected) || 0;
  const hd = parseFloat(hd_selected) || 0;

  // Largeur nervure = côté poteau le plus grand
  const b_nerv_cm = parseFloat(b_poteau) || 40;

  // FERRAILLAGE DALLE
  const S_radier = lx * ly;
  const sigma_calc = S_radier > 0 ? Ns_kN / S_radier : 0;
  const deltaAdm_kNm2 = sigma_calc; // sera vérifié par l'utilisateur

  const qu = S_radier > 0 ? Nu_kN / S_radier : 0;
  const d_dalle = hd > 0 ? 0.9 * hd : 0;
  const Mu_dalle = lx > 0 ? qu * lx ** 2 / 8 : 0; // kN.m/ml
  const Mu_daN = Mu_dalle * 100 * 100; // daN.cm/ml

  const mu_dalle = d_dalle > 0 ? Mu_daN / (100 * d_dalle ** 2 * FBC) : 0;
  const alfa_dalle = mu_dalle > 0 ? 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu_dalle))) : 0;
  const zb_dalle = d_dalle * (1 - 0.4 * alfa_dalle);
  const sigmaS = (fe_val * 10) / 1.15;
  const Ast_dalle = zb_dalle > 0 ? Mu_daN / (zb_dalle * sigmaS) : null;

  const hr_options = [];
  for (let v = hr_min_cm; v <= hr_min_cm + 80; v += 5) hr_options.push(v);
  const hd_options = [];
  for (let v = hd_min_cm; v <= hd_min_cm + 40; v += 5) hd_options.push(v);

  useEffect(() => {
    onChange({ Lmax, Lmax_perp, Lx, Ly, b_poteau, Nu, Ns, fc28, fe, K_sol, hr_selected, hd_selected });
  }, [Lmax, Lmax_perp, Lx, Ly, b_poteau, Nu, Ns, fc28, fe, K_sol, hr_selected, hd_selected]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        {[
          ["L<sub>max</sub> entre axes poteaux (parallèle nervures) m", Lmax, setLmax, "ex: 6.4"],
          ["L<sub>max</sub> entre axes poteaux (perpend. nervures) m", Lmax_perp, setLmaxPerp, "ex: 5.0"],
          ["L<sub>x</sub> radier (m)", Lx, setLx, "ex: 12"],
          ["L<sub>y</sub> radier (m)", Ly, setLy, "ex: 8"],
          ["b côté poteau (cm)", b_poteau, setBPoteau, "40"],
          ["N<sub>u</sub> total (kN)", Nu, setNu, "ex: 5000"],
          ["N<sub>ser</sub> total (kN)", Ns, setNs, "ex: 3500"],
          ["f<sub>c28</sub> (MPa)", fc28, setFc28, "25"],
        ].map(([label, val, set, ph]) => (
          <div key={ph}>
            <label className="text-xs text-muted-foreground mb-1 block" dangerouslySetInnerHTML={{ __html: label }} />
            <input type="number" value={val} onChange={e => set(e.target.value)} placeholder={ph}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        ))}
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">K sol (MPa/m) — raideur</label>
          <input type="number" value={K_sol} onChange={e => setKSol(e.target.value)} placeholder="40"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      <div className="flex gap-2">
        {[["FeE400", "400"], ["FeE500", "500"]].map(([nom, v]) => (
          <button key={v} onClick={() => setFe(v)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${fe === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{nom}</button>
        ))}
      </div>

      {/* PRÉDIM NERVURE */}
      {Lmax_m > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p className="font-bold text-foreground mb-1">🏗️ Prédimensionnement Nervure</p>
          <p>Condition 1 — hmin ≥ 25 cm ✔</p>
          <p>Condition forfaitaire : L<sub>max</sub>/12 ≤ h<sub>r</sub> ≤ L<sub>max</sub>/8</p>
          <p>= {f(Lmax_m*100/12,0)} cm ≤ h<sub>r</sub> ≤ {f(Lmax_m*100/8,0)} cm</p>
          <p>Condition longueur élastique : h<sub>r</sub> ≥ √[(2/π·L<sub>max</sub>)^(4/3) · K/E<sub>vj</sub>]</p>
          <p>E<sub>vj</sub> = {Evj} MPa | K = {K} MPa</p>
          <p>h<sub>r</sub> ≥ <strong>{hr_elastic_cm} cm</strong></p>
          <p className="text-primary font-bold">→ h<sub>r,min</sub> = max(25, {hr_forfait_min}, {hr_elastic_cm}) = <strong>{hr_min_cm} cm</strong></p>
          <p>Largeur nervure b = côté poteau = <strong>{b_nerv_cm} cm</strong></p>
        </div>
      )}

      {Lmax_m > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground block">Adopter h<sub>r</sub> (cm) ≥ {hr_min_cm} cm</label>
          <div className="flex gap-2 flex-wrap">
            {hr_options.slice(0, 12).map(v => (
              <button key={v} onClick={() => setHrSelected(v)}
                className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${hr_selected == v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
        </div>
      )}

      {/* ÉPAISSEUR DALLE */}
      {Lmax_perp_m > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p className="font-bold text-foreground mb-1">📋 Épaisseur dalle radier</p>
          <p>h<sub>d</sub> ≥ L<sub>max</sub>/20 et h<sub>d</sub> ≥ 25 cm</p>
          <p>L<sub>max,perp</sub>/20 = {f(Lmax_perp_m*100/20,0)} cm</p>
          <p className="text-primary font-bold">→ h<sub>d,min</sub> = <strong>{hd_min_cm} cm</strong></p>
        </div>
      )}

      {Lmax_perp_m > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground block">Adopter h<sub>d</sub> dalle (cm) ≥ {hd_min_cm} cm</label>
          <div className="flex gap-2 flex-wrap">
            {hd_options.slice(0, 10).map(v => (
              <button key={v} onClick={() => setHdSelected(v)}
                className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${hd_selected == v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
        </div>
      )}

      {hr > 0 && hd > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm font-mono">
          <p className="font-bold text-blue-800">Radier : L<sub>x</sub>={Lx||"?"} m × L<sub>y</sub>={Ly||"?"} m</p>
          <p>Nervure : h<sub>r</sub> = {hr} cm | b = {b_nerv_cm} cm</p>
          <p>Dalle : h<sub>d</sub> = {hd} cm</p>
        </div>
      )}

      {/* FERRAILLAGE DALLE */}
      {hd > 0 && S_radier > 0 && Nu_kN > 0 && (
        <div className="space-y-3">
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">🔍 Vérification contrainte sol</p>
            <p>S = {f(lx,1)} × {f(ly,1)} = <strong>{f(S_radier,2)} m²</strong></p>
            <p>σ<sub>calc</sub> = N<sub>ser</sub>/S = {f(Ns_kN,0)}/{f(S_radier,2)} = <strong>{f(sigma_calc,2)} kN/m²</strong></p>
            <p className="text-muted-foreground text-xs">Comparer à δadm du site pour validation</p>
            <p>q<sub>u</sub> = N<sub>u</sub>/S = <strong>{f(qu,2)} kN/m²</strong></p>
          </div>

          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">📏 Moment bande de 1m</p>
            <p>M<sub>u</sub> = q<sub>u</sub>×L<sub>x</sub>²/8 = {f(qu,2)}×{f(lx,2)}²/8 = <strong>{f(Mu_dalle,3)} kN.m/ml = {f(Mu_daN,0)} daN.cm</strong></p>
          </div>

          {Ast_dalle !== null && (
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
              <p className="font-bold text-foreground mb-1">🔩 Armatures dalle (sens L<sub>x</sub> et L<sub>y</sub>)</p>
              <p>d = 0.9 × h<sub>d</sub> = 0.9 × {hd} = <strong>{f(d_dalle,1)} cm</strong></p>
              <p>μ = M<sub>u</sub>/(b·d²·f<sub>bc</sub>) = {f(Mu_daN,0)}/(100×{f(d_dalle,2)}²×{FBC}) = <strong>{f(mu_dalle,4)}</strong></p>
              <p>→ Pivot <strong className="text-primary">{mu_dalle <= 0.186 ? "A" : "B"}</strong></p>
              <p>α = {f(alfa_dalle,4)} | z<sub>b</sub> = <strong>{f(zb_dalle,3)} cm</strong></p>
              <p>σ<sub>s</sub> = {fe_val*10}/1.15 = <strong>{f(sigmaS,2)} bars</strong></p>
              <p className="text-primary font-bold text-base">A<sub>st</sub> = <strong>{f(Ast_dalle,3)} cm²/ml</strong></p>
            </div>
          )}
          {Ast_dalle !== null && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 grid grid-cols-2 gap-2">
              <p className="col-span-2 text-xs font-bold text-green-800 mb-1">Choix :</p>
              {choixAciers(Ast_dalle).map((c, i) => (
                <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center text-xs">
                  <p className="font-bold text-green-700">{c.n}HA{c.diam}/ml</p>
                  <p className="text-muted-foreground">A={c.A} cm²</p>
                  <p className="text-muted-foreground">st≈{lx > 0 ? Math.floor(lx*100/c.n) : "—"} cm</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}