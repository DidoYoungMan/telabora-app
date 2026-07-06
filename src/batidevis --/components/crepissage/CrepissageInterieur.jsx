import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcCrepissage } from "../../lib/calculations";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function CrepissageInterieur() {
  const [volumeElevation, setVolumeElevation] = useState(0);
  const [epaisseurMur, setEpaisseurMur] = useState(0);
  const [epaisseurCrepi, setEpaisseurCrepi] = useState(0.0025);
  const [dosage, setDosage] = useState(250);
  const [volumeBenne, setVolumeBenne] = useState(0);
  const [surfaceManuelle, setSurfaceManuelle] = useState("");

  // Surface auto = volume × 2 / épaisseur mur (les deux faces intérieures)
  const surfaceAuto = (volumeElevation && epaisseurMur)
    ? Math.round((volumeElevation * 2 / epaisseurMur) * 100) / 100
    : 0;

  const surface = surfaceManuelle !== "" ? parseFloat(surfaceManuelle) || 0 : surfaceAuto;

  const result = useMemo(() => {
    if (!surface || !dosage) return null;
    return calcCrepissage({ surface, dosage, epaisseur: epaisseurCrepi });
  }, [surface, dosage, epaisseurCrepi]);

  const benneSable = (result && volumeBenne > 0) ? Math.ceil(result.sable / volumeBenne) : null;

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Surface intérieure à crépir</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Calculée depuis l'élévation du mur : Volume × 2 / Épaisseur. Modifiable ci-dessous.
        </p>
        <div className="grid grid-cols-2 gap-4 mb-4 max-w-sm">
          <InputField label="Volume élévation" unit="m³" value={volumeElevation} onChange={setVolumeElevation} />
          <InputField label="Épaisseur du mur" unit="m" value={epaisseurMur} onChange={setEpaisseurMur} />
        </div>
        {surfaceAuto > 0 && (
          <div className="mb-3 p-3 bg-muted/50 rounded-lg text-sm">
            <span className="text-muted-foreground">Surface calculée : </span>
            <strong>{surfaceAuto} m²</strong>
            <span className="text-xs text-muted-foreground ml-2">(= volume × 2 / épaisseur)</span>
          </div>
        )}
        <div className="max-w-xs">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Surface à crépir — m² (modifiable)</Label>
          <Input
            type="number"
            placeholder={surfaceAuto > 0 ? `${surfaceAuto}` : "Saisir la surface..."}
            value={surfaceManuelle}
            onChange={(e) => setSurfaceManuelle(e.target.value)}
            className="font-mono text-sm h-10"
          />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Paramètres</h3>
        <div className="grid grid-cols-3 gap-4 max-w-md">
          <InputField label="Épaisseur crépissage" unit="m" value={epaisseurCrepi} onChange={setEpaisseurCrepi} step="0.0001" />
          <InputField label="Dosage ciment" unit="kg/m³" value={dosage} onChange={setDosage} />
          <InputField label="Volume benne" unit="m³" value={volumeBenne} onChange={setVolumeBenne} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-muted/30 rounded-lg p-3 text-sm">
            <span className="text-muted-foreground">Surface traitée : </span><strong>{surface} m²</strong>
            <span className="mx-3 text-muted-foreground">|</span>
            <span className="text-muted-foreground">Épaisseur : </span><strong>{(epaisseurCrepi * 100).toFixed(2)} cm</strong>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Volume crépissage" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div>
              <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
              {benneSable !== null && (
                <p className="text-xs text-center text-muted-foreground font-medium mt-1">≈ {benneSable} benne{benneSable > 1 ? 's' : ''}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}