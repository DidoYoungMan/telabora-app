import { useState, useEffect } from "react";

export default function PredimensionnementDalle({ data, onChange }) {
  const [lx, setLx] = useState(data?.lx || "");
  const [ly, setLy] = useState(data?.ly || "");
  const [ht, setHt] = useState(data?.ht || "12");

  const lxNum = parseFloat(lx);
  const lyNum = parseFloat(ly);
  const valid = lxNum > 0 && lyNum > 0 && lxNum <= lyNum;

  const alfa = valid ? lxNum / lyNum : null;
  const porteDansDeuxSens = alfa !== null && alfa >= 0.4;

  // Calcul ht théorique
  let htTheo = null;
  if (valid) {
    if (!porteDansDeuxSens) {
      // Dalle portant dans un seul sens : ht = Lx/20 (en cm si Lx en cm)
      htTheo = lxNum / 20;
    } else {
      // Dalle portant dans deux sens : ht = Lx/35 à Lx/45
      htTheo = lxNum / 35;
    }
  }

  const htOptions = Array.from({ length: 14 }, (_, i) => i + 12); // 12 à 25

  useEffect(() => {
    onChange({ lx: lxNum, ly: lyNum, ht: parseInt(ht), alfa, porteDansDeuxSens });
  }, [lx, ly, ht]);

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        1. Prédimensionnement de la Dalle
      </h3>

      {/* Tableau dimensions */}
      <div>
        <p className="text-sm font-semibold text-muted-foreground mb-2">Dimensions du panneau</p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-primary/10">
              <th className="border border-border px-3 py-2 text-left font-semibold text-foreground">Dimensions</th>
              <th className="border border-border px-3 py-2 text-center font-semibold text-foreground">Quantité</th>
              <th className="border border-border px-3 py-2 text-center font-semibold text-foreground">Unité</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-border px-3 py-2 font-medium text-foreground">
                L<sub>x</sub> <span className="text-xs text-muted-foreground">(petite côté)</span>
              </td>
              <td className="border border-border px-2 py-1">
                <input
                  type="number"
                  value={lx}
                  onChange={(e) => setLx(e.target.value)}
                  placeholder="ex: 350"
                  className="w-full px-2 py-1 rounded border border-border bg-background text-center focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </td>
              <td className="border border-border px-3 py-2 text-center text-muted-foreground font-medium">cm</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-medium text-foreground">
                L<sub>y</sub> <span className="text-xs text-muted-foreground">(grande côté)</span>
              </td>
              <td className="border border-border px-2 py-1">
                <input
                  type="number"
                  value={ly}
                  onChange={(e) => setLy(e.target.value)}
                  placeholder="ex: 500"
                  className="w-full px-2 py-1 rounded border border-border bg-background text-center focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </td>
              <td className="border border-border px-3 py-2 text-center text-muted-foreground font-medium">cm</td>
            </tr>
          </tbody>
        </table>
        {lxNum > 0 && lyNum > 0 && lxNum > lyNum && (
          <p className="text-xs text-destructive mt-1">⚠️ Lx doit être ≤ Ly (Lx est la petite côté)</p>
        )}
      </div>

      {/* Calcul alfa */}
      {valid && (
        <div className="bg-secondary/50 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">α (Lx/Ly) =</span>
            <span className="text-primary font-bold text-lg">{lxNum}/{lyNum} = {alfa.toFixed(3)}</span>
            <span className={`font-bold ${porteDansDeuxSens ? "text-green-600" : "text-orange-500"}`}>
              {porteDansDeuxSens ? "≥ 0,4" : "< 0,4"}
            </span>
          </div>

          <div className={`rounded-lg px-4 py-2 font-semibold text-sm ${porteDansDeuxSens ? "bg-green-100 text-green-800 border border-green-200" : "bg-orange-100 text-orange-800 border border-orange-200"}`}>
            {porteDansDeuxSens
              ? "✔ Dalle portant dans deux sens"
              : "✔ Dalle portant dans un seul sens"}
          </div>
        </div>
      )}

      {/* Calcul épaisseur */}
      {valid && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">
            Épaisseur théorique h<sub>t</sub> :
          </p>
          {!porteDansDeuxSens ? (
            <div className="bg-secondary/30 rounded-lg px-4 py-3 text-sm font-mono">
              h<sub>t</sub> = L<sub>x</sub>/20 = {lxNum}/20 = <strong>{htTheo?.toFixed(1)} cm</strong>
              {htTheo < 12 && <span className="text-muted-foreground ml-2">→ minimum 12 cm</span>}
            </div>
          ) : (
            <div className="bg-secondary/30 rounded-lg px-4 py-3 text-sm font-mono">
              h<sub>t</sub> = L<sub>x</sub>/35 = {lxNum}/35 = <strong>{htTheo?.toFixed(1)} cm</strong>
              {htTheo < 12 && <span className="text-muted-foreground ml-2">→ minimum 12 cm</span>}
            </div>
          )}

          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-foreground">
              Épaisseur retenue h<sub>t</sub> :
            </label>
            <select
              value={ht}
              onChange={(e) => setHt(e.target.value)}
              className="px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {htOptions.map((v) => (
                <option key={v} value={v}>{v} cm</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-muted-foreground">
            d = 0,9 × h<sub>t</sub> = 0,9 × {ht} = <strong>{(0.9 * parseInt(ht)).toFixed(1)} cm</strong>
          </p>
        </div>
      )}
    </div>
  );
}