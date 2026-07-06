import { useState, useEffect } from "react";

const FC28 = 250; // bars
const ACIERS = [
  { nom: "FeE400 (400 MPa)", fe: 400 },
  { nom: "FeE500 (500 MPa)", fe: 500 },
  { nom: "FeE235 (235 MPa)", fe: 235 },
];

const HA_DIAMS = [8, 10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);

function choixAciers(Al_cm2, minAl_cm2) {
  const target = Math.max(Al_cm2, minAl_cm2);
  const results = [];
  for (let n = 4; n <= 12; n++) {
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= target && A <= target * 1.8) results.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  }
  return results.slice(0, 4);
}

export default function DimensionnementColonne({ predim, descente, data, onChange }) {
  const [acierIdx, setAcierIdx] = useState(data?.acierIdx ?? 0);
  const [sectionOverrides, setSectionOverrides] = useState(data?.sectionOverrides || {});

  const a_global = parseFloat(predim?.a) || 0;
  const b_global = parseFloat(predim?.b) || a_global;
  const cumulatif = descente?.cumulatif || [];

  const acier = ACIERS[acierIdx];
  const fe = acier.fe * 10; // bars
  const sigmaS = fe / 1.15;

  const setOverride = (i, field, val) => {
    setSectionOverrides(prev => {
      const next = { ...prev, [i]: { ...(prev[i] || {}), [field]: val } };
      onChange({ acierIdx, sectionOverrides: next, done: true });
      return next;
    });
  };

  const f = (n, d = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(d) : "—");

  // Dimensionnement par niveau
  const niveauxDim = (descente?.niveaux || []).map((niv, i) => {
    const Nu = (cumulatif[i] || 0) * 100; // kN → daN
    const L0 = parseFloat(niv.L0 || 3.0) * 100; // m → cm
    const Lf = 0.7 * L0;
    const a_niv = parseFloat(sectionOverrides[i]?.a) || a_global;
    const b_niv = parseFloat(sectionOverrides[i]?.b) || b_global;
    const Br = (a_niv - 2) * (b_niv - 2);
    const i_val = b_niv / (2 * Math.sqrt(3));
    const lambda = i_val > 0 ? Lf / i_val : 0;
    const alpha = lambda <= 50
      ? 0.85 / (1 + 0.2 * (lambda / 35) ** 2)
      : 0.6 * (50 / lambda) ** 2;
    const terme_beton = Br * FC28 / (0.9 * 1.5);
    const Al_calc = alpha > 0 ? (Nu / alpha - terme_beton) / sigmaS : 0;
    const Al_min = 0.002 * a_niv * b_niv;
    const Al_max = 0.05 * a_niv * b_niv;
    const aciers_techno = Al_calc < Al_min;
    const Al_retenu = Math.max(Al_calc, Al_min);
    return { Nu, L0, Lf, Br, i_val, lambda, alpha, Al_calc, Al_min, Al_max, Al_retenu, aciers_techno, a_niv, b_niv };
  });

  useEffect(() => {
    onChange({ acierIdx, sectionOverrides, done: niveauxDim.length > 0 });
  }, [acierIdx, sectionOverrides]);

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">3. Dimensionnement du Poteau (ELU)</h3>

      <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
        <p>Section globale : <strong>{a_global} × {b_global} cm</strong> &nbsp;|&nbsp; f<sub>c28</sub> = {FC28} bars</p>
        <p className="text-xs text-muted-foreground">Vous pouvez modifier a×b individuellement par niveau ci-dessous.</p>
        <p>Formule : N<sub>u</sub> ≤ α × [B<sub>r</sub>·f<sub>c28</sub>/(0,9·γ<sub>b</sub>) + A<sub>l</sub>·f<sub>e</sub>/γ<sub>s</sub>]</p>
      </div>

      {/* Acier */}
      <div>
        <p className="text-sm font-semibold mb-2">Type d'acier :</p>
        <div className="flex flex-col gap-2">
          {ACIERS.map((ac, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${acierIdx === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="acierCol" checked={acierIdx === i} onChange={() => setAcierIdx(i)} className="accent-primary" />
              <span className="text-sm font-medium">{ac.nom}</span>
              <span className="text-xs text-muted-foreground ml-auto">σ<sub>s</sub> = {f((ac.fe * 10) / 1.15, 1)} bars</span>
            </label>
          ))}
        </div>
      </div>

      {/* Résultats par niveau */}
      {niveauxDim.map((niv, i) => {
        const nomNiv = descente?.niveaux?.[i]?.nom || `Niveau ${i + 1}`;
        const choix = choixAciers(niv.Al_retenu, niv.Al_min);
        const ovA = sectionOverrides[i]?.a || '';
        const ovB = sectionOverrides[i]?.b || '';
        return (
          <div key={i} className="border border-border rounded-xl overflow-hidden">
            {/* Header avec section modifiable */}
            <div className="bg-primary/10 px-4 py-2 font-semibold text-sm flex flex-wrap items-center justify-between gap-2">
              <span>{nomNiv}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-normal">a×b (cm) :</span>
                <input
                  type="number"
                  value={ovA}
                  onChange={e => setOverride(i, 'a', e.target.value)}
                  placeholder={String(a_global)}
                  className="w-16 px-2 py-1 rounded border border-border bg-background text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <span className="text-xs">×</span>
                <input
                  type="number"
                  value={ovB}
                  onChange={e => setOverride(i, 'b', e.target.value)}
                  placeholder={String(b_global)}
                  className="w-16 px-2 py-1 rounded border border-border bg-background text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="p-4">
              <table className="w-full border-collapse text-sm">
                <tbody>
                  <tr className="bg-secondary/20">
                    <td className="border border-border px-3 py-2">N<sub>u</sub></td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.Nu, 1)} daN = {f(niv.Nu / 100, 1)} kN</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-3 py-2">a × b</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{niv.a_niv} × {niv.b_niv} cm</td>
                  </tr>
                  <tr className="bg-secondary/20">
                    <td className="border border-border px-3 py-2">L<sub>f</sub> = 0,7·L₀</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.Lf, 1)} cm</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-3 py-2">B<sub>r</sub> = (a−2)(b−2)</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.Br, 0)} cm²</td>
                  </tr>
                  <tr className="bg-secondary/20">
                    <td className="border border-border px-3 py-2">i = b/(2√3)</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.i_val, 2)} cm</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-3 py-2">λ = L<sub>f</sub>/i</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.lambda, 2)} {niv.lambda < 50 ? "< 50 ✔" : "> 50"}</td>
                  </tr>
                  <tr className="bg-secondary/20">
                    <td className="border border-border px-3 py-2">α = 0,85/[1+0,2(λ/35)²]</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.alpha, 3)}</td>
                  </tr>
                  <tr className={niv.aciers_techno ? "bg-yellow-50" : "bg-primary/5"}>
                    <td className="border border-border px-3 py-2 font-bold text-primary">A<sub>l</sub> calculé</td>
                    <td className="border border-border px-3 py-2 font-mono text-right font-bold text-primary">
                      {niv.aciers_techno ? `${f(niv.Al_calc, 3)} < A_min → aciers technologiques` : `${f(niv.Al_calc, 3)} cm²`}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border px-3 py-2">0,2% Br ≤ A<sub>l</sub> ≤ 5% Br</td>
                    <td className="border border-border px-3 py-2 font-mono text-right">{f(niv.Al_min, 3)} ≤ A<sub>l</sub> ≤ {f(niv.Al_max, 3)} cm²</td>
                  </tr>
                  <tr className="bg-green-50">
                    <td className="border border-border px-3 py-2 font-bold text-green-700">A<sub>l</sub> retenu</td>
                    <td className="border border-border px-3 py-2 font-mono text-right font-bold text-green-700">{f(niv.Al_retenu, 3)} cm²</td>
                  </tr>
                </tbody>
              </table>

              {choix.length > 0 && (
                <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs font-bold text-green-800 mb-2">Choix :</p>
                  <div className="grid grid-cols-2 gap-2">
                    {choix.map((c, j) => (
                      <div key={j} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                        <p className="font-bold text-green-700">{c.n} HA{c.diam}</p>
                        <p className="text-xs text-muted-foreground">A = {c.A} cm² — cadres HA6 à 15 cm</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}