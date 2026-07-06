import { useState, useEffect } from "react";

// Table µx / µy
const TABLE_MU = [
  { alpha: 0.40, mux: 0.110, muy_ratio: 0.250 },
  { alpha: 0.45, mux: 0.102, muy_ratio: 0.250 },
  { alpha: 0.50, mux: 0.095, muy_ratio: 0.250 },
  { alpha: 0.55, mux: 0.088, muy_ratio: 0.250 },
  { alpha: 0.60, mux: 0.081, muy_ratio: 0.305 },
  { alpha: 0.65, mux: 0.0745, muy_ratio: 0.369 },
  { alpha: 0.70, mux: 0.068, muy_ratio: 0.436 },
  { alpha: 0.75, mux: 0.062, muy_ratio: 0.509 },
  { alpha: 0.80, mux: 0.056, muy_ratio: 0.595 },
  { alpha: 0.85, mux: 0.051, muy_ratio: 0.685 },
  { alpha: 0.90, mux: 0.046, muy_ratio: 0.778 },
  { alpha: 0.95, mux: 0.041, muy_ratio: 0.887 },
  { alpha: 1.00, mux: 0.037, muy_ratio: 1.000 },
];

const ACIERS = [
  { nom: "FeE400 (400 MPa)", fe: 400 },
  { nom: "FeE500 (500 MPa)", fe: 500 },
  { nom: "FeE235 (235 MPa)", fe: 235 },
];

// Interpolation linéaire
function interpolate(alpha) {
  if (alpha <= TABLE_MU[0].alpha) return { ...TABLE_MU[0] };
  if (alpha >= TABLE_MU[TABLE_MU.length - 1].alpha) return { ...TABLE_MU[TABLE_MU.length - 1] };
  for (let i = 0; i < TABLE_MU.length - 1; i++) {
    const a = TABLE_MU[i], b = TABLE_MU[i + 1];
    if (alpha >= a.alpha && alpha <= b.alpha) {
      const t = (alpha - a.alpha) / (b.alpha - a.alpha);
      return {
        alpha,
        mux: a.mux + t * (b.mux - a.mux),
        muy_ratio: a.muy_ratio + t * (b.muy_ratio - a.muy_ratio),
      };
    }
  }
}

// Surface acier HA8 et HA10 (cm²)
const HA8 = Math.PI * 0.4 * 0.4 ;   // ≈ 0.5027 cm²
const HA10 = Math.PI * 0.5 * 0.5 ;  // ≈ 0.7854 cm²

function choixAciers(Ast) {
    const nHA8 = Math.ceil(Ast / HA8);
  const nHA10 = Math.ceil(Ast / HA10);
  console.log("ZXCVBNMASDFGH-- AST",Ast,"--nHA8",HA8,"--nHA10",HA10,"Vrais--nHA8",Ast / HA8,"Vrais--nHA10",Ast / HA10)

  const st8 = Math.floor(100 / nHA8);
  const st10 = Math.floor(100 / nHA10);
  return { nHA8, nHA10, st8: Math.min(st8, 33), st10: Math.min(st10, 33) };
}

export default function DimensionnementDalle({ alfa, ht, lx, Pu, porteDansDeuxSens, data, onChange }) {
  const [acierIdx, setAcierIdx] = useState(data?.acierIdx ?? 0);

  const htCm = parseInt(ht) || 12;
  const d = 0.9 * htCm; // cm
  const b = 100; // cm (1m)
  const fbu = 25; // MPa = 250 bar
  const fbc = 0.85 * fbu / 1; // MPa → on convertit en bar = 141.67 bars (25 MPa * 10 = 250 bars, fbc=141.67 bars)
  const fbcBar = 141.67; // bars
  const lxCm = parseFloat(lx) || 0;
  const PuKNm = parseFloat(Pu) || 0; // kN/ml

  const acier = ACIERS[acierIdx];
  const fe = acier.fe * 10; // bars (400 MPa → 4000 bars)
  const sigmaS = fe / 1.15; // bars

  let result = null;

  if (lxCm > 0 && PuKNm > 0 && htCm > 0) {
    if (!porteDansDeuxSens) {
      // Dalle portant dans un seul sens — calcul comme poutre rectangulaire
      const Mu = PuKNm * (lxCm / 100) ** 2 / 8; // kN.m
      const MuBar = Mu * 100; // kN.m → daN.m : 1 kN = 100 daN, donc * 100... non
      // Mu en kN.m → converti en kN.cm (×100) pour cohérence avec b,d en cm
      const fbc_kNcm2 = fbcBar * 0.01; // kN/cm²
      const sigma_kNcm2 = sigmaS * 0.01;
      const miu = (Mu * 100) / (b * d * d * fbc_kNcm2); // sans dimension
      const alfa_calc = 1.25 * (1 - Math.sqrt(1 - 2 * miu));
      const Nbc = 0.8 * alfa_calc * b * d * fbc_kNcm2; // kN
      const Nst = Nbc;
      const Ast = Nst / sigma_kNcm2; // cm²

      result = {
        type: "un_sens",
        Mu, miu, alfa_calc, Nst,
        Ast,
        choix: choixAciers(Ast),
      };
    } else {
      // Dalle portant dans deux sens
      const mu = interpolate(parseFloat(alfa));
      const mux = mu.mux;
      const muy_ratio = mu.muy_ratio;

      const lxM = lxCm / 100;
      const Mox = mux * PuKNm * lxM * lxM; // kN.m
      const Moy = muy_ratio * Mox; // kN.m

      const Mtx = 0.85 * Mox;
      const Mty = 0.85 * Moy;
      const Max = 0.5 * Mox;
      const May = 0.5 * Moy;

      const fbc_kNcm2 = fbcBar * 0.01;
      const sigma_kNcm2 = sigmaS * 0.01;

      function calcArmature(M) {
        // M en kN.m → kN.cm (×100)
        const miu = (M * 100) / (b * d * d * fbc_kNcm2);
        const alfaC = 1.25 * (1 - Math.sqrt(1 - 2 * miu));
        const Nst = 0.8 * alfaC * b * d * fbc_kNcm2;
        const Ast = Nst / sigma_kNcm2;
        return { miu, alfaC, Nst, Ast, choix: choixAciers(Ast) };
      }

      result = {
        type: "deux_sens",
        mux, muy_ratio, Mox, Moy, Mtx, Mty, Max, May,
        traveeX: calcArmature(Mtx),
        traveeY: calcArmature(Mty),
        appuiX: calcArmature(Max),
        appuiY: calcArmature(May),
      };
    }
  }

  useEffect(() => {
    onChange({ acierIdx, result });
  }, [acierIdx, alfa, ht, lx, Pu]);

  const formatNum = (n, dec = 4) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        3. Dimensionnement des armatures
      </h3>

      {/* Paramètres */}
      <div className="bg-secondary/40 rounded-xl p-4 space-y-1 text-sm font-mono">
        <p>b = 1 m = {b} cm &nbsp;|&nbsp; d = 0,9 × {htCm} = <strong>{d} cm</strong></p>
        <p>f<sub>bu</sub> = {fbu} MPa &nbsp;|&nbsp; f<sub>bc</sub> = 0,85 × {fbu}/1 = <strong>{fbcBar} bars</strong></p>
      </div>

      {/* Choix acier */}
      <div>
        <p className="text-sm font-semibold text-foreground mb-2">Type d'acier :</p>
        <div className="flex flex-col gap-2">
          {ACIERS.map((a, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${acierIdx === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="acier" checked={acierIdx === i} onChange={() => setAcierIdx(i)} className="accent-primary" />
              <span className="text-sm font-medium">{a.nom}</span>
              <span className="text-xs text-muted-foreground ml-auto">σ<sub>s</sub> = {(a.fe * 10 / 1.15).toFixed(2)} bars</span>
            </label>
          ))}
        </div>
      </div>

      {/* Résultats */}
      {!result && (
        <p className="text-sm text-muted-foreground italic text-center py-4">
          Renseignez les étapes 1 et 2 pour afficher les calculs.
        </p>
      )}

      {result?.type === "un_sens" && (
        <div className="space-y-4">
          <p className="text-sm font-bold text-orange-700 bg-orange-50 border border-orange-200 rounded-lg px-4 py-2">
            Dalle portant dans un seul sens — Calcul comme poutre rectangulaire
          </p>
          <table className="w-full border-collapse text-sm">
            <tbody>
              <tr className="bg-secondary/30">
                <td className="border border-border px-3 py-2 font-medium">M<sub>u</sub> = P<sub>u</sub>×L<sub>x</sub>²/8</td>
                <td className="border border-border px-3 py-2 font-mono text-right"><strong>{formatNum(result.Mu, 3)} kN.m</strong></td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2 font-medium">μ = M<sub>u</sub>/(b·d²·f<sub>bc</sub>)</td>
                <td className="border border-border px-3 py-2 font-mono text-right">{formatNum(result.miu, 5)} → <span className="text-green-700 font-bold">P.A.</span></td>
              </tr>
              <tr className="bg-secondary/30">
                <td className="border border-border px-3 py-2 font-medium">α = 1,25(1 − √(1−2μ))</td>
                <td className="border border-border px-3 py-2 font-mono text-right">{formatNum(result.alfa_calc, 5)}</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2 font-medium">N<sub>bc</sub> = N<sub>st</sub> = 0,8·α·b·d·f<sub>bc</sub></td>
                <td className="border border-border px-3 py-2 font-mono text-right"><strong>{formatNum(result.Nst * 100, 2)} daN</strong></td>
              </tr>
              <tr className="bg-secondary/30">
                <td className="border border-border px-3 py-2 font-medium">σ<sub>s</sub> = f<sub>e</sub>/1,15</td>
                <td className="border border-border px-3 py-2 font-mono text-right">{formatNum(sigmaS, 2)} bars = {formatNum(sigmaS / 100, 4)} kN/cm²</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2 font-bold text-primary">A<sub>st</sub> = N<sub>st</sub>/σ<sub>s</sub></td>
                <td className="border border-border px-3 py-2 font-mono text-right text-primary font-bold text-base">{formatNum(result.Ast, 3)} cm²/ml</td>
              </tr>
            </tbody>
          </table>
          <ChoixAciersDisplay choix={result.choix} label="A" />
        </div>
      )}

      {result?.type === "deux_sens" && (
        <div className="space-y-5">
          <p className="text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
            Dalle portant dans deux sens — α = {formatNum(parseFloat(alfa), 3)}
          </p>

          {/* Coefficients µ */}
          <div className="bg-secondary/40 rounded-xl p-4 space-y-1 text-sm font-mono">
            <p>μ<sub>x</sub> = <strong>{formatNum(result.mux, 4)}</strong> &nbsp;|&nbsp; μ<sub>y</sub>/μ<sub>x</sub> = <strong>{formatNum(result.muy_ratio, 4)}</strong></p>
          </div>

          {/* Moments */}
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-primary/10">
                <th className="border border-border px-3 py-2 text-left font-semibold">Moment</th>
                <th className="border border-border px-3 py-2 text-left font-semibold">Formule</th>
                <th className="border border-border px-3 py-2 text-center font-semibold">Valeur (kN.m)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["M₀ₓ = μₓ·Pu·Lx²", `${formatNum(result.mux,4)} × ${PuKNm.toFixed(3)} × ${((lxCm/100)**2).toFixed(4)}`, result.Mox],
                ["M₀ᵧ = μᵧ/μₓ × M₀ₓ", `${formatNum(result.muy_ratio,4)} × ${formatNum(result.Mox,3)}`, result.Moy],
                ["Mtₓ = 0,85·M₀ₓ", `0,85 × ${formatNum(result.Mox,3)}`, result.Mtx],
                ["Mtᵧ = 0,85·M₀ᵧ", `0,85 × ${formatNum(result.Moy,3)}`, result.Mty],
                ["Maₓ = 0,5·M₀ₓ", `0,5 × ${formatNum(result.Mox,3)}`, result.Max],
                ["Maᵧ = 0,5·M₀ᵧ", `0,5 × ${formatNum(result.Moy,3)}`, result.May],
              ].map(([label, formule, val], i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-secondary/20" : ""}>
                  <td className="border border-border px-3 py-2 font-mono text-xs">{label}</td>
                  <td className="border border-border px-3 py-2 font-mono text-xs text-muted-foreground">{formule}</td>
                  <td className="border border-border px-3 py-2 text-center font-bold text-primary">{formatNum(val, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Armatures en travée */}
          <SectionArmature label="Armatures en travée — sens X (Mtₓ)" M={result.Mtx} arma={result.traveeX} sigmaS={sigmaS} b={b} d={d} fbcBar={fbcBar} />
          <SectionArmature label="Armatures en travée — sens Y (Mtᵧ)" M={result.Mty} arma={result.traveeY} sigmaS={sigmaS} b={b} d={d} fbcBar={fbcBar} />
          <SectionArmature label="Armatures aux appuis — sens X (Maₓ)" M={result.Max} arma={result.appuiX} sigmaS={sigmaS} b={b} d={d} fbcBar={fbcBar} />
          <SectionArmature label="Armatures aux appuis — sens Y (Maᵧ)" M={result.May} arma={result.appuiY} sigmaS={sigmaS} b={b} d={d} fbcBar={fbcBar} />

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-sm text-yellow-800">
            <strong>NB :</strong> Pour raison technique, on peut adopter A<sub>x</sub> = A<sub>y</sub> = 7HA8/ml — st = 15 cm
          </div>
        </div>
      )}
    </div>
  );
}

function SectionArmature({ label, M, arma, sigmaS, b, d, fbcBar }) {

  console.log("SMODNSODNSODUJ---Label:", label);
  console.log("SMODNSODNSODUJ---M:", M);
  console.log("SMODNSODNSODUJ---Armature:", arma);
  console.log("SMODNSODNSODUJ---σs:", sigmaS);
  console.log("SMODNSODNSODUJ---b:", b);
  console.log("SMODNSODNSODUJ---d:", d);
  console.log("SMODNSODNSODUJ---fbcBar:", fbcBar);
  const formatNum = (n, dec = 4) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <div className="bg-primary/10 px-4 py-2 font-semibold text-sm text-foreground">{label}</div>
      <div className="p-4 space-y-3">
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr className="bg-secondary/20">
              <td className="border border-border px-3 py-2 font-medium">M = </td>
              <td className="border border-border px-3 py-2 font-mono text-right"><strong>{formatNum(M, 3)} kN.m</strong></td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-medium">μ = M/(b·d²·f<sub>bc</sub>)</td>
              <td className="border border-border px-3 py-2 font-mono text-right">{formatNum(arma.miu, 5)} → <span className="text-green-700 font-bold">P.A.</span></td>
            </tr>
            <tr className="bg-secondary/20">
              <td className="border border-border px-3 py-2 font-medium">α = 1,25(1−√(1−2μ))</td>
              <td className="border border-border px-3 py-2 font-mono text-right">{formatNum(arma.alfaC, 5)}</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-medium">N<sub>st</sub> = 0,8·α·b·d·f<sub>bc</sub></td>
              <td className="border border-border px-3 py-2 font-mono text-right"><strong>{formatNum(arma.Nst * 100, 2)} daN</strong></td>
            </tr>
            <tr className="bg-secondary/20">
              <td className="border border-border px-3 py-2 font-bold text-primary">A<sub>st</sub> = N<sub>st</sub>/σ<sub>s</sub></td>
              <td className="border border-border px-3 py-2 font-mono text-right text-primary font-bold text-base">{formatNum(arma.Ast, 3)} cm²/ml</td>
            </tr>
          </tbody>
        </table>
        <ChoixAciersDisplay choix={arma.choix} label={label.includes("X") ? "x" : "y"} />
      </div>
    </div>
  );
}

function ChoixAciersDisplay({ choix, label }) {
  const HA8_area = Math.PI * 0.4 * 0.4 / 4;
  const HA10_area = Math.PI * 0.5 * 0.5 / 4;

  console.log("CHOIX MCSPFDIODUSDISYSI---",choix) 

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm space-y-1">
      <p className="font-bold text-green-800 text-xs mb-2">Choix des aciers :</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
          <p className="font-bold text-green-700">{choix.nHA8} HA 8/ml</p>
          <p className="text-xs text-muted-foreground">st ≈ {choix.st8} cm</p>
          <p className="text-xs text-muted-foreground">A = {(choix.nHA8 * HA8_area).toFixed(3)} cm²</p>
        </div>
        <div className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
          <p className="font-bold text-green-700">{choix.nHA10} HA 10/ml</p>
          <p className="text-xs text-muted-foreground">st ≈ {choix.st10} cm</p>
          <p className="text-xs text-muted-foreground">A = {(choix.nHA10 * HA10_area).toFixed(3)} cm²</p>
        </div>
      </div>
    </div>
  );
}