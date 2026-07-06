import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";

export default function EscalierForm() {
  const [data, setData] = useState({
    hauteurMaison: 0, longueurCage: 0, largeurEmmarchement: 0,
    hauteurContremarche: 18, nombreMarches: 0, largeurMarche: 28,
    epaisseurPaillasse: 15, dosage: 350,
    espacementAciers: 15,
    longueurPalier: 120, espacementAciersPalier: 15,
    plancheLongueur: 250, plancheLargeur: 30,
    volumeBenne: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const hauteurMaison = data.hauteurMaison/100, longueurCage = data.longueurCage/100;
    const largeurEmmarchement = data.largeurEmmarchement/100;
    const hauteurContremarche = data.hauteurContremarche/100, largeurMarche = data.largeurMarche/100;
    const epaisseurPaillasse = data.epaisseurPaillasse/100, dosage = data.dosage;
    const espacementAciers = data.espacementAciers/100;
    const longueurPalier = data.longueurPalier/100, espacementAciersPalier = data.espacementAciersPalier/100;
    const plancheLongueur = data.plancheLongueur/100, plancheLargeur = data.plancheLargeur/100;
    const nombreMarches = data.nombreMarches, volumeBenne = data.volumeBenne;
    if (!hauteurMaison || !longueurCage || !largeurEmmarchement || !nombreMarches) return null;

    // Hypoténuse (longueur développée de la paillasse)
    const hyp = round3(Math.sqrt(longueurCage * longueurCage + hauteurMaison * hauteurMaison));

    // Volume paillasse (prisme rectangulaire incliné)
    const volumePaillasse = round3(hyp * largeurEmmarchement * epaisseurPaillasse);

    // Volume des marches (triangles superposés)
    const volumeMarches = round3(nombreMarches * 0.5 * hauteurContremarche * largeurMarche * largeurEmmarchement);

    const volumeTotal = round3(volumePaillasse + volumeMarches);
    const ciment = round2((volumeTotal * dosage) / 50);
    const sable = round3(volumeTotal * 0.4);
    const gravier = round3(volumeTotal * 0.8);
    const benneSable = volumeBenne > 0 ? Math.ceil(sable / volumeBenne) : null;
    const benneGravier = volumeBenne > 0 ? Math.ceil(gravier / volumeBenne) : null;

    // Aciers longitudinaux paillasse: (larg / espac) × hyp
    const nbBarresLong = espacementAciers > 0 ? Math.ceil(largeurEmmarchement / espacementAciers) : 0;
    const barresLong = Math.ceil((nbBarresLong * hyp * 1.15) / 12);

    // Aciers palier de repos (2 lits comme dalle)
    const surfacePalier = longueurPalier * largeurEmmarchement;
    const barresPalierInfX = espacementAciersPalier > 0
      ? Math.ceil((longueurPalier * largeurEmmarchement * 1.15) / (espacementAciersPalier * 12)) : 0;
    const barresPalierInfY = espacementAciersPalier > 0
      ? Math.ceil((largeurEmmarchement * longueurPalier * 1.15) / (espacementAciersPalier * 12)) : 0;
    const barresPalierSupX = Math.ceil(barresPalierInfX / 2);
    const barresPalierSupY = Math.ceil(barresPalierInfY / 2);

    // Planches coffrage: (hyp + longueurPalier) × largeur / surface_planche
    const surfaceCoffrage = (hyp + longueurPalier) * largeurEmmarchement * 1.15;
    const surfacePlanche = plancheLongueur * plancheLargeur;
    const planches = surfacePlanche > 0 ? Math.ceil(surfaceCoffrage / surfacePlanche) : 0;

    return {
      hyp, volumePaillasse, volumeMarches, volumeTotal,
      ciment, sable, gravier, benneSable, benneGravier,
      barresLong, nbBarresLong,
      barresPalierInfX, barresPalierInfY, barresPalierSupX, barresPalierSupY,
      planches,
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Géométrie de l'escalier</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Hauteur de la maison" unit="cm" value={data.hauteurMaison} onChange={v => update('hauteurMaison', v)} />
          <InputField label="Longueur de la cage" unit="cm" value={data.longueurCage} onChange={v => update('longueurCage', v)} />
          <InputField label="Largeur emmarchement" unit="cm" value={data.largeurEmmarchement} onChange={v => update('largeurEmmarchement', v)} />
          <InputField label="Haut. contre-marche" unit="cm" value={data.hauteurContremarche} onChange={v => update('hauteurContremarche', v)} />
          <InputField label="Nombre de marches" value={data.nombreMarches} onChange={v => update('nombreMarches', v)} min={1} />
          <InputField label="Largeur marche (giron)" unit="cm" value={data.largeurMarche} onChange={v => update('largeurMarche', v)} />
          <InputField label="Épaisseur paillasse" unit="cm" value={data.epaisseurPaillasse} onChange={v => update('epaisseurPaillasse', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
        </div>
        {result && (
          <div className="mt-3 p-3 bg-muted/50 rounded-lg text-sm space-y-1">
            <div><span className="text-muted-foreground">Hypoténuse (longueur développée) : </span><strong>{result.hyp} m</strong></div>
            <div><span className="text-muted-foreground">Volume paillasse : </span><strong>{result.volumePaillasse} m³</strong></div>
            <div><span className="text-muted-foreground">Volume marches : </span><strong>{result.volumeMarches} m³</strong></div>
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Armatures</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Espac. aciers paillasse" unit="cm" value={data.espacementAciers} onChange={v => update('espacementAciers', v)} />
          <InputField label="Long. palier de repos" unit="cm" value={data.longueurPalier} onChange={v => update('longueurPalier', v)} />
          <InputField label="Espac. aciers palier" unit="cm" value={data.espacementAciersPalier} onChange={v => update('espacementAciersPalier', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage & Benne</h3>
        <div className="grid grid-cols-3 gap-4 max-w-md">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume total béton" value={result.volumeTotal} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div><ResultCard label="Sable" value={result.sable} unit="m³" highlight />{result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable>1?'s':''}</p>}</div>
            <div><ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />{result.benneGravier && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravier} benne{result.benneGravier>1?'s':''}</p>}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ResultCard label="Planches coffrage" value={result.planches} unit="pièces" highlight />
          </div>
          <div className="bg-card rounded-xl border p-4 space-y-3">
            <h4 className="font-semibold text-sm text-foreground/80">Armatures — Paillasse</h4>
            <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
              <span className="text-sm font-medium">Aciers long. ({result.nbBarresLong} × hyp {result.hyp}m)</span>
              <span className="font-mono font-bold text-accent">{result.barresLong} barres (12m)</span>
            </div>
          </div>
          <div className="bg-card rounded-xl border p-4 space-y-3">
            <h4 className="font-semibold text-sm text-foreground/80">Armatures — Palier de repos (2 lits)</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit inférieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresPalierInfX} barres</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresPalierInfY} barres</strong></div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit supérieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresPalierSupX} barres</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresPalierSupY} barres</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}