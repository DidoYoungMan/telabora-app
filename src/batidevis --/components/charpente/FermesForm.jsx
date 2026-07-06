import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round3, round2 } from "../../lib/calculations";

export default function FermesForm() {
  const [data, setData] = useState({
    nombreFermes: 0,
    portee: 0,
    hauteurPoincon: 0,
    espacementPannes: 0,
    longueurMaison: 0,
    debord: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const nombreFermes = data.nombreFermes;
    const portee = data.portee/100, hauteurPoincon = data.hauteurPoincon/100;
    const debord = data.debord/100;
    if (!nombreFermes || !portee || !hauteurPoincon) return null;

    // Système triangulé
    const tirant = round3(portee + 2 * debord); // longueur totale avec débords
    const demiPortee = portee / 2 + debord;
    const arbaletrier = round3(Math.sqrt(demiPortee * demiPortee + hauteurPoincon * hauteurPoincon));

    // Contrefiche : du bas de la contrefiche au poinçon (à mi-portée)
    const contrefiche = round3(Math.sqrt((demiPortee / 2) * (demiPortee / 2) + (hauteurPoincon / 2) * (hauteurPoincon / 2)));

    // Diagonale (même que contrefiche dans une ferme simple, vers le poinçon)
    const diagonale = contrefiche;

    // Longueur de bois par ferme
    const longueurParFerme = round3(tirant + 2 * arbaletrier + 2 * contrefiche + hauteurPoincon);
    const longueurTotale = round3(longueurParFerme * nombreFermes);

    return { tirant, arbaletrier, contrefiche, diagonale, longueurParFerme, longueurTotale };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Paramètres des fermes</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Nombre de fermes" value={data.nombreFermes} onChange={v => update('nombreFermes', v)} min={1} />
          <InputField label="Portée (tirant)" unit="cm" value={data.portee} onChange={v => update('portee', v)} />
          <InputField label="Hauteur du poinçon" unit="cm" value={data.hauteurPoincon} onChange={v => update('hauteurPoincon', v)} />
          <InputField label="Espac. entre pannes" unit="cm" value={data.espacementPannes} onChange={v => update('espacementPannes', v)} />
          <InputField label="Longueur maison" unit="cm" value={data.longueurMaison} onChange={v => update('longueurMaison', v)} />
          <InputField label="Débord de toit" unit="cm" value={data.debord} onChange={v => update('debord', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats — Système triangulé</h3>
          <div className="bg-card rounded-xl border p-4 space-y-3">
            <h4 className="font-semibold text-sm text-foreground/80">Éléments par ferme</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <ResultCard label="Tirant" value={result.tirant} unit="m" />
              <ResultCard label="Arbalétrier" value={result.arbaletrier} unit="m" highlight />
              <ResultCard label="Contrefiche" value={result.contrefiche} unit="m" highlight />
              <ResultCard label="Diagonale" value={result.diagonale} unit="m" highlight />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ResultCard label="Long. bois / ferme" value={result.longueurParFerme} unit="m" highlight />
            <ResultCard label="Long. bois total" value={result.longueurTotale} unit="m" highlight />
          </div>
        </div>
      )}
    </div>
  );
}