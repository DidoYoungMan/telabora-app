import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round3, round2 } from "../../lib/calculations";

export default function PannesForm() {
  const [data, setData] = useState({
    portee: 0, hauteurPoincon: 0, espacementPannes: 0,
    longueurMaison: 0, depassement: 0, debord: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const portee = data.portee/100, hauteurPoincon = data.hauteurPoincon/100;
    const espacementPannes = data.espacementPannes/100, longueurMaison = data.longueurMaison/100;
    const depassement = data.depassement/100, debord = data.debord/100;
    if (!portee || !hauteurPoincon || !espacementPannes || !longueurMaison) return null;

    const demiPortee = portee / 2 + debord;
    const arbaletrier = round3(Math.sqrt(demiPortee * demiPortee + hauteurPoincon * hauteurPoincon));

    // Nombre de pannes sur un arbalétrier (1 faîtière + pannes intermédiaires)
    const nbPannesParVersant = Math.floor(arbaletrier / espacementPannes) + 1;
    const nbPannesTotal = nbPannesParVersant * 2; // 2 versants

    const longueurPanne = round3(longueurMaison + depassement);
    const longueurTotale = round3(nbPannesTotal * longueurPanne);

    return { arbaletrier, nbPannesParVersant, nbPannesTotal, longueurPanne, longueurTotale };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Paramètres des pannes</h3>
        <p className="text-xs text-muted-foreground mb-4">Longueur panne = longueur maison + dépassement.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Portée ferme" unit="cm" value={data.portee} onChange={v => update('portee', v)} />
          <InputField label="Hauteur du poinçon" unit="cm" value={data.hauteurPoincon} onChange={v => update('hauteurPoincon', v)} />
          <InputField label="Espac. pannes" unit="cm" value={data.espacementPannes} onChange={v => update('espacementPannes', v)} />
          <InputField label="Longueur maison" unit="cm" value={data.longueurMaison} onChange={v => update('longueurMaison', v)} />
          <InputField label="Dépassement panne" unit="cm" value={data.depassement} onChange={v => update('depassement', v)} />
          <InputField label="Débord de toit" unit="cm" value={data.debord} onChange={v => update('debord', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-muted/30 rounded-lg p-3 text-sm space-y-1">
            <div><span className="text-muted-foreground">Arbalétrier : </span><strong>{result.arbaletrier} m</strong></div>
            <div><span className="text-muted-foreground">Pannes / versant : </span><strong>{result.nbPannesParVersant}</strong></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Nombre pannes total" value={result.nbPannesTotal} unit="pannes" highlight />
            <ResultCard label="Longueur / panne" value={result.longueurPanne} unit="m" />
            <ResultCard label="Longueur totale bois" value={result.longueurTotale} unit="m" highlight />
          </div>
        </div>
      )}
    </div>
  );
}