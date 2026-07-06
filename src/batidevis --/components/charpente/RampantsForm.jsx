import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round3 } from "../../lib/calculations";

export default function RampantsForm() {
  const [data, setData] = useState({
    nombreFermes: 0, portee: 0, hauteurPoincon: 0, debord: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const nombreFermes = data.nombreFermes;
    const portee = data.portee/100, hauteurPoincon = data.hauteurPoincon/100, debord = data.debord/100;
    if (!nombreFermes || !portee || !hauteurPoincon) return null;

    const demiPortee = portee / 2 + debord;
    const hyp = round3(Math.sqrt(demiPortee * demiPortee + hauteurPoincon * hauteurPoincon));
    const totalRampants = round3(hyp * 2 * nombreFermes);

    return { hyp, totalRampants };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Paramètres</h3>
        <p className="text-xs text-muted-foreground mb-4">Somme des hypoténuses × 2 (les deux versants).</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Nombre de fermes" value={data.nombreFermes} onChange={v => update('nombreFermes', v)} min={1} />
          <InputField label="Portée" unit="cm" value={data.portee} onChange={v => update('portee', v)} />
          <InputField label="Hauteur du poinçon" unit="cm" value={data.hauteurPoincon} onChange={v => update('hauteurPoincon', v)} />
          <InputField label="Débord" unit="cm" value={data.debord} onChange={v => update('debord', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 gap-3">
            <ResultCard label="Hypoténuse (1 versant)" value={result.hyp} unit="m" />
            <ResultCard label="Total rampants (2 versants × fermes)" value={result.totalRampants} unit="m" highlight />
          </div>
        </div>
      )}
    </div>
  );
}