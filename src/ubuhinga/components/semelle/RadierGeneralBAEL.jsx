import { useState, useEffect } from "react";
import { CheckCircle } from "lucide-react";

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

export default function RadierGeneralBAEL({ element, onSave }) {
  const saved = element?.donnees_entree?.radier || {};

  const [Nu, setNu] = useState(saved?.Nu || "");
  const [Ns, setNs] = useState(saved?.Ns || "");
  const [sigmaSol, setSigmaSol] = useState(saved?.sigmaSol || "100");
  const [Lx, setLx] = useState(saved?.Lx || "");
  const [Ly, setLy] = useState(saved?.Ly || "");
  const [fe, setFe] = useState(saved?.fe || "400");
  const [hSelected, setHSelected] = useState(saved?.hSelected || "");
  const [done, setDone] = useState(saved?.done || false);

  const Nu_kN = parseFloat(Nu) || 0;
  const Ns_kN = parseFloat(Ns) || 0;
  const sigma = parseFloat(sigmaSol) || 100;
  const lx = parseFloat(Lx) || 0;
  const ly = parseFloat(Ly) || 0;
  const fe_val = parseFloat(fe) || 400;
  const h = parseFloat(hSelected) || 0;
  const d = 0.9 * h;
  const sigmaS = (fe_val * 10) / 1.15;

  const S_radier = lx * ly;
  const sigma_calc = S_radier > 0 ? Ns_kN / S_radier : 0;
  const sigma_ok = sigma_calc <= sigma;

  // Moment simplifié (radier plein) : Mu = qu × Lx² / 8 (bande de 1m)
  const qu = S_radier > 0 ? Nu_kN / S_radier : 0;
  const Mu_daNcm = qu * 100 * lx * lx * 100 / 8; // daN.cm/ml
  const mu = h > 0 ? Mu_daNcm / (100 * d * d * FBC) : 0;
  const alfa = mu > 0 ? 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu))) : 0;
  const zb = d * (1 - 0.4 * alfa);
  const Ast = h > 0 && zb > 0 ? Mu_daNcm / (zb * sigmaS) : null;

  const h_min = lx > 0 ? Math.ceil(lx * 100 / 20) : 20; // Lx/20 en cm

  useEffect(() => {
    onSave("radier", { Nu, Ns, sigmaSol, Lx, Ly, fe, hSelected, done });
  }, [Nu, Ns, sigmaSol, Lx, Ly, fe, hSelected, done]);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">Radier Général</h3>

      <div className="grid grid-cols-2 gap-4">
        {[
          ["N<sub>u</sub> total (kN)", Nu, setNu, "ex: 5000"],
          ["N<sub>ser</sub> total (kN)", Ns, setNs, "ex: 3500"],
          ["σ<sub>sol</sub> admissible (kN/m²)", sigmaSol, setSigmaSol, "100"],
          ["L<sub>x</sub> radier (m)", Lx, setLx, "ex: 12"],
          ["L<sub>y</sub> radier (m)", Ly, setLy, "ex: 8"],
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

      {S_radier > 0 && (
        <div className="space-y-4">
          {/* Étape 1 : Vérification sol */}
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">📐 Étape 1 — Vérification contrainte sol :</p>
            <p>S = L<sub>x</sub> × L<sub>y</sub> = {f(lx,1)} × {f(ly,1)} = <strong>{f(S_radier,2)} m²</strong></p>
            <p>σ<sub>calc</sub> = N<sub>ser</sub>/S = {f(Ns_kN,0)}/{f(S_radier,2)} = <strong>{f(sigma_calc,2)} kN/m²</strong></p>
            <p className={`font-bold ${sigma_ok ? "text-green-700" : "text-red-700"}`}>
              Condition : σ<sub>calc</sub> ≤ σ<sub>sol</sub> → {f(sigma_calc,2)} ≤ {sigma} kN/m² &nbsp;
              {sigma_ok ? "✔ OK" : "✗ Augmenter les dimensions"}
            </p>
            <p>q<sub>u</sub> = N<sub>u</sub>/S = {f(Nu_kN,0)}/{f(S_radier,2)} = <strong>{f(qu,2)} kN/m²</strong> (charge ultime de réaction du sol)</p>
          </div>
        </div>
      )}

      {S_radier > 0 && (
        <div>
          <label className="text-xs text-muted-foreground mb-1 block font-semibold">Étape 2 — Épaisseur h (cm) — min {h_min} cm (≥ L<sub>x</sub>/20)</label>
          <div className="flex gap-2 flex-wrap">
            {[20, 25, 30, 35, 40, 45, 50, 60, 70, 80].filter(v => v >= h_min - 5).map(v => (
              <button key={v} onClick={() => setHSelected(v)}
                className={`px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${parseInt(hSelected) === v ? "bg-primary text-white border-primary" : "border-border hover:bg-secondary"}`}>{v}</button>
            ))}
          </div>
          {h > 0 && <p className="text-xs text-muted-foreground mt-1">d = 0,9h = <strong>{f(d,1)} cm</strong></p>}
        </div>
      )}

      {Ast !== null && d > 0 && (
        <div className="space-y-4">
          {/* Étape 3 : Moment */}
          <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">📏 Étape 3 — Moment de flexion (bande de 1m) :</p>
            <p>M<sub>u</sub> = q<sub>u</sub> × L<sub>x</sub>² / 8</p>
            <p>M<sub>u</sub> = {f(qu,2)} × {f(lx,2)}² / 8 = <strong>{f(Mu_daNcm / 100, 2)} kN.m/ml = {f(Mu_daNcm, 0)} daN.cm/ml</strong></p>
          </div>

          {/* Étape 4 : Section armatures */}
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground mb-1">🔩 Étape 4 — Calcul des armatures :</p>
            <p>d = 0,9 × h = 0,9 × {h} = <strong>{f(d,2)} cm</strong></p>
            <p>μ = M<sub>u</sub> / (b × d² × f<sub>bc</sub>) = {f(Mu_daNcm,0)} / (100 × {f(d,2)}² × {FBC})</p>
            <p>μ = <strong>{f(mu, 4)}</strong> → Pivot <strong className="text-primary">{mu <= 0.186 ? "A" : "B"}</strong></p>
            <p>α = 1,25 × (1 − √(1 − 2μ)) = <strong>{f(alfa, 4)}</strong></p>
            <p>z<sub>b</sub> = d × (1 − 0,4α) = {f(d,2)} × (1 − 0,4 × {f(alfa,4)}) = <strong>{f(zb, 3)} cm</strong></p>
            <p>σ<sub>s</sub> = f<sub>e</sub>/γ<sub>s</sub> = {parseFloat(fe)*10}/1,15 = <strong>{f((parseFloat(fe)*10)/1.15, 2)} bars</strong></p>
            <p>A<sub>st</sub> = M<sub>u</sub> / (z<sub>b</sub> × σ<sub>s</sub>) = {f(Mu_daNcm,0)} / ({f(zb,3)} × {f((parseFloat(fe)*10)/1.15,2)})</p>
            <p className="text-primary font-bold text-base">A<sub>st</sub> = <strong>{f(Ast, 3)} cm²/ml</strong> (sens L<sub>x</sub> et L<sub>y</sub>)</p>
          </div>

          {/* Choix */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 grid grid-cols-2 gap-2">
            <p className="col-span-2 text-xs font-bold text-green-800 mb-1">Choix des aciers :</p>
            {choixAciers(Ast).map((c, i) => (
              <div key={i} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                <p className="font-bold text-green-700">{c.n} HA{c.diam}/ml</p>
                <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                <p className="text-xs text-muted-foreground">st ≈ {lx > 0 ? Math.floor(lx * 100 / c.n) : "—"} cm</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={() => setDone(true)}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${done ? "bg-green-500 text-white" : "bg-green-600 text-white hover:bg-green-700"}`}>
          <CheckCircle className="w-4 h-4" /> {done ? "✔ Terminé" : "OK — Terminé"}
        </button>
      </div>
    </div>
  );
}