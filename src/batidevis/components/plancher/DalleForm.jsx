import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";
import { useSurfaceAjustement } from "../SurfaceAjustement";

export default function DalleForm() {
  const { surfaceAjustement, ui: surfaceAjustUI } = useSurfaceAjustement();
  const [data, setData] = useState({
    longueur: 0, largeur: 0, epaisseur: 15, dosage: 350,
    plancheLongueur: 250, plancheLargeur: 30,
    madrieurLongueur: 300, espacementMadriers: 50,
    espacementEtais: 50,
    espacementAciersInf: 15, espacementAciersSup: 15,
    volumeBenne: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const raw = data;
    const longueur = raw.longueur/100, largeur = raw.largeur/100, epaisseur = raw.epaisseur/100;
    const dosage = raw.dosage;
    const plancheLongueur = raw.plancheLongueur/100, plancheLargeur = raw.plancheLargeur/100;
    const madrieurLongueur = raw.madrieurLongueur/100, espacementMadriers = raw.espacementMadriers/100;
    const espacementEtais = raw.espacementEtais/100;
    const espacementAciersInf = raw.espacementAciersInf/100, espacementAciersSup = raw.espacementAciersSup/100;
    if (!longueur || !largeur || !epaisseur) return null;

    // Surface totale avec ajustements
    const surfaceBase = longueur * largeur;
    const surfaceTotale = Math.max(0, surfaceBase + surfaceAjustement);

    // Béton
    const volume = round3(surfaceTotale * epaisseur);
    const ciment = round2((volume * dosage) / 50);
    const sable = round3(volume * 0.4);
    const gravier = round3(volume * 0.8);

    // Planches : (L×H + périmètre×e) × 1.15 / surface planche
    const perimetre = 2 * (longueur + largeur);
    const surfaceCoffragePlancher = surfaceTotale;
    const surfaceCoffrageRives = perimetre * epaisseur;
    const surfaceTotaleCoffrage = (surfaceCoffragePlancher + surfaceCoffrageRives) * 1.15;
    const surfacePlanche = plancheLongueur * plancheLargeur;
    const planches = surfacePlanche > 0 ? Math.ceil(surfaceTotaleCoffrage / surfacePlanche) : 0;

    // Madriers : (L ÷ espac_madriers) × 2 × largeur ÷ longueur_madrier
    const madriers = madrieurLongueur > 0
      ? Math.ceil(((longueur / espacementMadriers) * 2 * largeur) / madrieurLongueur) : 0;

    // Étais : (L÷espac_madriers) × (larg÷espac_etais) + L×2 + larg×1
    const nEtaisCentral = Math.floor(longueur / espacementMadriers) * Math.floor(largeur / espacementEtais);
    const nEtaisPeripheriques = longueur * 2 + largeur * 1;
    const nombreEtais = Math.ceil(nEtaisCentral + nEtaisPeripheriques);

    // Clous en kg : baseClous = nb_etais ÷ 0.5
    const baseClous = Math.ceil(nombreEtais / 0.5);
    const clous8cm = round2(baseClous / 120);
    const clous10cm = round2(baseClous / 75);
    const clous12cm = round2(baseClous / 50);

    // Cales = nombre d'étais
    const cales = nombreEtais;

    // Aciers lit inférieur sens X et Y
    const barresInfX = espacementAciersInf > 0
      ? Math.ceil((surfaceTotale * 1.15) / (espacementAciersInf * 12)) : 0;
    const barresInfY = espacementAciersInf > 0
      ? Math.ceil((surfaceTotale * 1.15) / (espacementAciersInf * 12)) : 0;

    // Aciers lit supérieur = moitié du lit inférieur
    const barresSupX = Math.ceil(barresInfX / 2);
    const barresSupY = Math.ceil(barresInfY / 2);

    const benneSable = data.volumeBenne > 0 ? Math.ceil(sable / data.volumeBenne) : null;
    const benneGravier = data.volumeBenne > 0 ? Math.ceil(gravier / data.volumeBenne) : null;
    return {
      volume, ciment, sable, gravier, benneSable, benneGravier,
      planches, madriers, nombreEtais, cales,
      clous8cm, clous10cm, clous12cm,
      barresInfX, barresInfY, barresSupX, barresSupY,
    };
  }, [data, surfaceAjustement]);

  return (
    <div className="space-y-6">
      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions de la dalle</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Largeur" unit="cm" value={data.largeur} onChange={v => update('largeur', v)} />
          <InputField label="Épaisseur" unit="cm" value={data.epaisseur} onChange={v => update('epaisseur', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage — Planches & Madriers</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Long. madrier" unit="cm" value={data.madrieurLongueur} onChange={v => update('madrieurLongueur', v)} />
          <InputField label="Espac. madriers" unit="cm" value={data.espacementMadriers} onChange={v => update('espacementMadriers', v)} />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Étais</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Espac. étais (sens L)" unit="cm" value={data.espacementEtais} onChange={v => update('espacementEtais', v)} />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Armatures</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Espac. aciers lit inf." unit="cm" value={data.espacementAciersInf} onChange={v => update('espacementAciersInf', v)} />
          <InputField label="Espac. aciers lit sup." unit="cm" value={data.espacementAciersSup} onChange={v => update('espacementAciersSup', v)} />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Lit supérieur = moitié du lit inférieur.</p>
      </div>

      {surfaceAjustUI}

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Benne (optionnel)</h3>

        <div className="max-w-xs"><InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} /></div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume béton" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div><ResultCard label="Sable" value={result.sable} unit="m³" highlight />{result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable>1?'s':''}</p>}</div>
            <div><ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />{result.benneGravier && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravier} benne{result.benneGravier>1?'s':''}</p>}</div>
          </div>

          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Coffrage</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <ResultCard label="Planches" value={result.planches} unit="pièces" highlight />
              <ResultCard label="Madriers" value={result.madriers} unit="pièces" highlight />
              <ResultCard label="Étais" value={result.nombreEtais} unit="pièces" highlight />
              <ResultCard label="Cales" value={result.cales} unit="pièces" highlight />
            </div>
          </div>

          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Clous pour étais</h4>
            <div className="grid grid-cols-3 gap-3">
              <ResultCard label="Clous 8 cm" value={result.clous8cm} unit="kg" highlight />
              <ResultCard label="Clous 10 cm" value={result.clous10cm} unit="kg" highlight />
              <ResultCard label="Clous 12 cm" value={result.clous12cm} unit="kg" highlight />
            </div>
          </div>

          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Armatures</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit inférieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresInfX} barres (12m)</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresInfY} barres (12m)</strong></div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit supérieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresSupX} barres (12m)</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresSupY} barres (12m)</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}