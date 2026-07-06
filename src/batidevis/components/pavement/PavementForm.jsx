import { useState, useMemo } from "react";
import { useSurfaceAjustement } from "../SurfaceAjustement";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const CHAPES = [
  { value: 'lisse', label: 'Chape lisse / crépissée' },
  { value: 'carreaux', label: 'En carreaux' },
  { value: 'marbre', label: 'En marbre' },
  { value: 'terrazzo', label: 'En terrazzo' },
];

export default function PavementForm() {
  const { surfaceAjustement, ui: surfaceAjustUI } = useSurfaceAjustement();
  const [data, setData] = useState({
    longueur: 0, largeur: 0,
    epaisseurSablePropr: 5, epaisseurHerisson: 15, epaisseurBetonForme: 10,
    dosageBetonForme: 350,
    typeChape: 'lisse', epaisseurChape: 4, dosageChape: 350,
    volumeBenne: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const longueur = data.longueur/100, largeur = data.largeur/100;
    const epaisseurSablePropr = data.epaisseurSablePropr/100, epaisseurHerisson = data.epaisseurHerisson/100;
    const epaisseurBetonForme = data.epaisseurBetonForme/100, epaisseurChape = data.epaisseurChape/100;
    const { dosageBetonForme, typeChape, dosageChape, volumeBenne } = data;
    if (!longueur || !largeur) return null;

    const surface = round2(Math.max(0, longueur * largeur + surfaceAjustement));

    // Sable de propreté
    const volSablePropr = round3(surface * epaisseurSablePropr * 1.2);
    const benneSablePropr = volumeBenne > 0 ? Math.ceil(volSablePropr / volumeBenne) : null;

    // Hérisson de moellon
    const volHerisson = round3(surface * epaisseurHerisson);

    // Béton de forme
    const volBetonForme = round3(surface * epaisseurBetonForme);
    const sableBetonForme = round3(volBetonForme * 0.4);
    const gravierBetonForme = round3(volBetonForme * 0.8);
    const cimentBetonForme = round2((volBetonForme * dosageBetonForme) / 50);
    const benneBeton = volumeBenne > 0 ? Math.ceil(sableBetonForme / volumeBenne) : null;
    const benneGravierBeton = volumeBenne > 0 ? Math.ceil(gravierBetonForme / volumeBenne) : null;

    // Chape
    let chapeResult = null;
    if (typeChape === 'lisse') {
      const volChape = round3(surface * epaisseurChape);
      const sableChape = round3(volChape * 1.2);
      const cimentChape = round2(surface * epaisseurChape * dosageChape / 50);
      const benneSableChape = volumeBenne > 0 ? Math.ceil(sableChape / volumeBenne) : null;
      chapeResult = { label: 'Chape lisse', sableChape, cimentChape, benneSableChape };
    }

    return {
      surface, volSablePropr, benneSablePropr, volHerisson,
      volBetonForme, sableBetonForme, gravierBetonForme, cimentBetonForme, benneBeton, benneGravierBeton,
      typeChape, chapeResult,
    };
  }, [data, surfaceAjustement]);

  return (
    <div className="space-y-6">
      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Surface</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Largeur" unit="cm" value={data.largeur} onChange={v => update('largeur', v)} />
        </div>
        {data.longueur > 0 && data.largeur > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">Surface : <strong>{round2(data.longueur * data.largeur)} m²</strong></p>
        )}
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Sable de propreté</h3>
        <div className="max-w-xs"><InputField label="Épaisseur" unit="cm" value={data.epaisseurSablePropr} onChange={v => update('epaisseurSablePropr', v)} /></div>
        <p className="text-xs text-muted-foreground mt-2">Volume = surface × épaisseur × 1,2</p>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Hérisson de moellon</h3>
        <div className="max-w-xs"><InputField label="Épaisseur" unit="cm" value={data.epaisseurHerisson} onChange={v => update('epaisseurHerisson', v)} /></div>
        <p className="text-xs text-muted-foreground mt-2">Volume = surface × épaisseur</p>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Béton de forme</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Épaisseur (4–15 cm)" unit="cm" value={data.epaisseurBetonForme} onChange={v => update('epaisseurBetonForme', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosageBetonForme} onChange={v => update('dosageBetonForme', v)} />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Revêtement / Chape</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Type de revêtement</Label>
            <Select value={data.typeChape} onValueChange={v => update('typeChape', v)}>
              <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
              <SelectContent>{CHAPES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {data.typeChape === 'lisse' && <>
            <InputField label="Épaisseur chape" unit="cm" value={data.epaisseurChape} onChange={v => update('epaisseurChape', v)} />
            <InputField label="Dosage chape" unit="kg/m³" value={data.dosageChape} onChange={v => update('dosageChape', v)} />
          </>}
        </div>
      </div>

      {surfaceAjustUI}

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Volume de la benne</h3>
        <div className="max-w-xs"><InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} /></div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats — Surface : {result.surface} m²</h3>

          <div className="bg-card rounded-xl border p-4 space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Sable de propreté</h4>
            <div className="flex items-center gap-3">
              <ResultCard label="Volume" value={result.volSablePropr} unit="m³" highlight />
              {result.benneSablePropr && <p className="text-sm text-muted-foreground">≈ {result.benneSablePropr} benne{result.benneSablePropr > 1 ? 's' : ''}</p>}
            </div>
          </div>

          <div className="bg-card rounded-xl border p-4 space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Hérisson de moellon</h4>
            <ResultCard label="Volume" value={result.volHerisson} unit="m³" highlight />
          </div>

          <div className="bg-card rounded-xl border p-4 space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Béton de forme</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <ResultCard label="Volume" value={result.volBetonForme} unit="m³" />
              <ResultCard label="Ciment" value={result.cimentBetonForme} unit="sacs (50kg)" highlight />
              <div><ResultCard label="Sable" value={result.sableBetonForme} unit="m³" highlight />{result.benneBeton && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneBeton} benne{result.benneBeton > 1 ? 's' : ''}</p>}</div>
              <div><ResultCard label="Gravier" value={result.gravierBetonForme} unit="m³" highlight />{result.benneGravierBeton && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravierBeton} benne{result.benneGravierBeton > 1 ? 's' : ''}</p>}</div>
            </div>
          </div>

          {result.chapeResult && (
            <div className="bg-card rounded-xl border p-4 space-y-2">
              <h4 className="font-semibold text-sm text-foreground/80">{result.chapeResult.label}</h4>
              <div className="flex gap-3 flex-wrap items-center">
                <ResultCard label="Ciment" value={result.chapeResult.cimentChape} unit="sacs (50kg)" highlight />
                <div><ResultCard label="Sable" value={result.chapeResult.sableChape} unit="m³" highlight />{result.chapeResult.benneSableChape && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.chapeResult.benneSableChape} benne{result.chapeResult.benneSableChape > 1 ? 's' : ''}</p>}</div>
              </div>
            </div>
          )}

          {(data.typeChape === 'carreaux' || data.typeChape === 'marbre' || data.typeChape === 'terrazzo') && (
            <div className="bg-card rounded-xl border p-4">
              <h4 className="font-semibold text-sm text-foreground/80 mb-2">{CHAPES.find(c => c.value === data.typeChape)?.label}</h4>
              <ResultCard label="Surface à couvrir" value={result.surface} unit="m²" highlight />
            </div>
          )}
        </div>
      )}
    </div>
  );
}