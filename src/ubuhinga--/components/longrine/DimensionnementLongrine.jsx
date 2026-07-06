import { useState, useEffect } from "react";

const FBC = 141.67;
const HA_DIAMS = [6, 8, 10, 12, 14, 16, 20, 25];
const HA_AREAS = HA_DIAMS.map(d => Math.PI * (d / 10) ** 2 / 4);
const ACIERS = [
  { nom: "FeE400 (400 MPa)", fe: 400 },
  { nom: "FeE500 (500 MPa)", fe: 500 },
  { nom: "FeE235 (235 MPa)", fe: 235 },
];

// Calcul section rectangulaire (longrine, pas de table)
function calcRect(M_kNm, b_cm, d_cm, fe_MPa) {
  if (!M_kNm || M_kNm <= 0 || !b_cm || !d_cm) return null;
  const Mu = M_kNm * 10000; // daN.cm
  const sigS = (fe_MPa * 10) / 1.15;
  const mu = Mu / (b_cm * d_cm * d_cm * FBC);
  if (mu >= 0.5) return { error: `μ = ${mu.toFixed(3)} ≥ 0,5 — Section insuffisante`, mu };
  const pivot = mu <= 0.186 ? "A" : mu <= 0.371 ? "B" : "C";
  const alfa = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu)));
  const Nst = 0.8 * alfa * b_cm * d_cm * FBC;
  const Ast = Nst / sigS;
  return { Mu, mu, pivot, alfa, Nst, Ast, sigS };
}

function choixAciers(Ast) {
  const res = [];
  for (let n = 2; n <= 10; n++)
    for (let j = 0; j < HA_DIAMS.length; j++) {
      const A = n * HA_AREAS[j];
      if (A >= Ast && A <= Ast * 1.6) res.push({ n, diam: HA_DIAMS[j], A: +A.toFixed(3) });
    }
  return res.slice(0, 4);
}

function calcMoments(methode, spans, Pu, typeAppui) {
  const n = spans.length;
  if (methode === "isostatique" || n === 1) {
    const L = parseFloat(spans[0]?.L) / 100 || 0;
    const M0 = typeAppui === "console" ? Pu * L * L / 2
      : typeAppui === "encastree" ? Pu * L * L / 12
        : Pu * L * L / 8;
    return [{ travee: 1, L, M0, Mt: M0, Ma_g: typeAppui === "encastree" ? -M0 : 0, Ma_d: typeAppui === "encastree" ? -M0 : 0 }];
  }
  if (methode === "caquot") {
    const Ls = spans.map(s => parseFloat(s.L) / 100);
    const Lf = Ls.map((l, i) => (i === 0 || i === n - 1 ? 0.8 * l : l));
    const Ma = new Array(n + 1).fill(0);
    for (let i = 1; i < n; i++) {
      const lw = Lf[i - 1], le = Lf[i];
      Ma[i] = -(Pu * (lw ** 3 + le ** 3) * 0.7) / (8.5 * (lw + le));
    }
    const Lmax = Math.max(...Ls);
    Ma[0] = -0.2 * (Pu * Lmax * Lmax / 8);
    Ma[n] = -0.2 * (Pu * Lmax * Lmax / 8);
    return Ls.map((L, i) => {
      const M0 = Pu * L * L / 8;
      const T0 = Pu * L / 2 - (Ma[i + 1] - Ma[i]) / L;
      const xm = T0 / Pu;
      const Mt = xm > 0 && xm < L ? Pu * xm * (L - xm) / 2 + Ma[i] + (Ma[i + 1] - Ma[i]) * xm / L : 0.75 * M0;
      return { travee: i + 1, L, M0, Mt: Math.max(Mt, 0.75 * M0), Ma_g: Ma[i], Ma_d: Ma[i + 1] };
    });
  }
  // Forfaitaire
  return spans.map((s, i) => {
    const L = parseFloat(s.L) / 100;
    const M0 = Pu * L * L / 8;
    const coef = (i === 0 || i === n - 1) ? 0.85 : 0.70;
    return { travee: i + 1, L, M0, Mt: coef * M0, Ma_g: -0.15 * M0, Ma_d: -0.15 * M0 };
  });
}

const TYPE_APPUI_ISO = [
  { key: "biappui", label: "Bi-appuyée — M₀ = PL²/8" },
  { key: "console", label: "Console — M₀ = PL²/2" },
  { key: "encastree", label: "Encastrée 2 appuis — M₀ = PL²/12" },
];

export default function DimensionnementLongrine({ predim, descente, data, onChange }) {
  const [acierIdx, setAcierIdx] = useState(data?.acierIdx ?? 0);
  const [typeAppui, setTypeAppui] = useState(data?.typeAppui || "biappui");

  const h = parseFloat(predim?.hSelected) || 0;
  const b = parseFloat(predim?.bSelected) || 0;
  const d = 0.9 * h;
  const Pu = parseFloat(descente?.Pu) || 0;
  const methode = descente?.methode || "isostatique";
  const spans = predim?.spans || [];
  const fe = ACIERS[acierIdx].fe;

  const moments = Pu > 0 && spans.length > 0 && h > 0 ? calcMoments(methode, spans, Pu, typeAppui) : [];
  const Vmax = moments.length > 0 ? Math.max(...moments.map(m => Pu * m.L / 2)) : 0;

  // Effort tranchant
  const ftj = 6 + 0.06 * 250; // 21 bars
  const tau_u = Vmax > 0 && b > 0 && d > 0 ? (Vmax * 100) / (b * d) : 0;
  const tau_adm = 0.3 * ftj;
  const Az = 2 * Math.PI * 0.3 * 0.3 / 4;
  const caquot = [7, 8, 9, 11, 13, 16, 20, 25];
  const st_etrier = caquot.find(s => s >= Math.min(0.75 * d, 20)) || 20;

  useEffect(() => {
    onChange({ acierIdx, typeAppui, moments });
  }, [acierIdx, typeAppui, Pu, methode]);

  const f = (n, dec = 3) => (n !== undefined && !isNaN(n) ? n.toFixed(dec) : "—");

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        3. Dimensionnement — Section Rectangulaire ({methode})
      </h3>

      <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono">
        b = {b} cm &nbsp;|&nbsp; h = {h} cm &nbsp;|&nbsp; d = 0,9h = <strong>{f(d, 1)} cm</strong> &nbsp;|&nbsp; f<sub>bc</sub> = {FBC} bars
      </div>

      {methode === "isostatique" && (
        <div>
          <p className="text-sm font-semibold mb-2">Type d'appui :</p>
          <div className="space-y-2">
            {TYPE_APPUI_ISO.map(t => (
              <label key={t.key} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${typeAppui === t.key ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
                <input type="radio" name="typeAppuiLG" checked={typeAppui === t.key} onChange={() => setTypeAppui(t.key)} className="accent-primary" />
                <span className="text-sm font-medium">{t.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-sm font-semibold mb-2">Type d'acier :</p>
        <div className="flex flex-col gap-2">
          {ACIERS.map((a, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${acierIdx === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="acierLG" checked={acierIdx === i} onChange={() => setAcierIdx(i)} className="accent-primary" />
              <span className="text-sm font-medium">{a.nom}</span>
              <span className="text-xs text-muted-foreground ml-auto">σ<sub>s</sub> = {f((a.fe * 10) / 1.15, 1)} bars</span>
            </label>
          ))}
        </div>
      </div>

      {moments.map((m, i) => {
        const resTrav = calcRect(m.Mt, b, d, fe);
        const resApp = Math.abs(m.Ma_g) > 0.01 ? calcRect(Math.abs(m.Ma_g), b, d, fe) : null;
        return (
          <div key={i} className="border border-border rounded-xl overflow-hidden">
            <div className="bg-primary/10 px-4 py-2 font-semibold text-sm">
              Travée T{m.travee} — L = {f(m.L, 2)} m &nbsp;|&nbsp; M₀ = {f(m.M0, 2)} kN.m
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm font-semibold text-green-700">En travée — M<sub>t</sub> = {f(m.Mt, 3)} kN.m</p>
              {resTrav && !resTrav.error && (
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    <tr className="bg-secondary/20"><td className="border border-border px-3 py-2">μ = M<sub>u</sub>/(b·d²·f<sub>bc</sub>)</td><td className="border border-border px-3 py-2 font-mono text-right">{f(resTrav.mu, 4)} → <span className="font-bold text-primary">Pivot {resTrav.pivot}</span></td></tr>
                    <tr><td className="border border-border px-3 py-2">α</td><td className="border border-border px-3 py-2 font-mono text-right">{f(resTrav.alfa, 4)}</td></tr>
                    <tr className="bg-secondary/20"><td className="border border-border px-3 py-2">N<sub>st</sub></td><td className="border border-border px-3 py-2 font-mono text-right">{f(resTrav.Nst)} daN</td></tr>
                    <tr className="bg-primary/5"><td className="border border-border px-3 py-2 font-bold text-primary">A<sub>st</sub></td><td className="border border-border px-3 py-2 font-mono text-right font-bold text-primary text-base">{f(resTrav.Ast)} cm²</td></tr>
                  </tbody>
                </table>
              )}
              {resTrav?.error && <p className="text-destructive text-sm">{resTrav.error}</p>}
              {resTrav && !resTrav.error && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 grid grid-cols-2 gap-2">
                  {choixAciers(resTrav.Ast).map((c, j) => (
                    <div key={j} className="bg-white rounded-lg border border-green-200 px-3 py-2 text-center">
                      <p className="font-bold text-green-700">{c.n} HA{c.diam}</p>
                      <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                    </div>
                  ))}
                </div>
              )}

              {resApp && !resApp.error && (
                <div className="border-t border-border pt-4">
                  <p className="text-sm font-semibold text-orange-700 mb-2">Aux appuis — M<sub>a</sub> = {f(Math.abs(m.Ma_g), 3)} kN.m</p>
                  <p className="text-sm font-bold text-orange-700">A<sub>st</sub> = {f(resApp.Ast)} cm²</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {choixAciers(resApp.Ast).map((c, j) => (
                      <div key={j} className="bg-white rounded-lg border border-orange-200 px-3 py-2 text-center">
                        <p className="font-bold text-orange-700">{c.n} HA{c.diam}</p>
                        <p className="text-xs text-muted-foreground">A = {c.A} cm²</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Étriers */}
      {Vmax > 0 && b > 0 && (
        <div className="border border-red-200 rounded-xl overflow-hidden">
          <div className="bg-red-50 px-4 py-2 font-semibold text-sm text-red-800">Étriers</div>
          <div className="p-4 text-sm font-mono space-y-1">
            <p>V<sub>max</sub> = {f(Vmax, 1)} kN &nbsp;|&nbsp; τ<sub>u</sub> = {f(tau_u, 3)} bars &nbsp;|&nbsp; τ<sub>adm</sub> = {f(tau_adm, 2)} bars</p>
            <p className={tau_u <= tau_adm ? "text-green-700 font-bold" : "text-orange-700 font-bold"}>
              {tau_u <= tau_adm ? "✔ Pas d'armatures d'âme nécessaires" : "⚠ Armatures d'âme requises"}
            </p>
            <p>A<sub>z</sub> (2 HA6) = {f(Az, 4)} cm² &nbsp;|&nbsp; st = {st_etrier} cm</p>
          </div>
        </div>
      )}
    </div>
  );
}