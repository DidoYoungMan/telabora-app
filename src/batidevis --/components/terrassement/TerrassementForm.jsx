import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";

export default function TerrassementForm() {
  const [data, setData] = useState({
    longueur: 0, largeur: 0, hauteur: 0,
    pente: 0, foisonnement: 30, volumeBenne: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const { longueur, largeur, hauteur, foisonnement, volumeBenne } = data;
    if (!longueur || !largeur || !hauteur) return null;
    const L = longueur / 100, l = largeur / 100, h = hauteur / 100;
    const volumeDeblai = L * l * h;
    const volumeFoisonne = volumeDeblai * (1 + foisonnement / 100);
    const nombreCamions = volumeBenne > 0 ? Math.ceil(volumeFoisonne / volumeBenne) : null;
    return { volumeDeblai: round3(volumeDeblai), volumeFoisonne: round3(volumeFoisonne), nombreCamions };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Largeur" unit="cm" value={data.largeur} onChange={v => update('largeur', v)} />
          <InputField label="Hauteur à terrasser" unit="cm" value={data.hauteur} onChange={v => update('hauteur', v)} />
          <InputField label="Pente du terrain" unit="%" value={data.pente} onChange={v => update('pente', v)} />
          <InputField label="Foisonnement" unit="%" value={data.foisonnement} onChange={v => update('foisonnement', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>
      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Volume déblais" value={result.volumeDeblai} unit="m³" />
            <ResultCard label="Volume foisonné" value={result.volumeFoisonne} unit="m³" highlight />
            {result.nombreCamions !== null && <ResultCard label="Nombre de camions" value={result.nombreCamions} unit="camions" highlight />}
          </div>
        </div>
      )}
    </div>
  );
}