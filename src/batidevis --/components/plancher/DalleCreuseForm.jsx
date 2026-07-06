import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";

export default function DalleCreuseForm() {
  const [data, setData] = useState({
    longueur: 0, largeur: 0,
    hauteurHourdis: 16, epaisseurDalleCompression: 5,
    largeurNervure: 12, espacementNervures: 60,
    longueurCorpsCreux: 50, largeurCorpsCreux: 20,
    dosage: 350,
    espacementAciersInf: 15, espacementAciersSup: 15,
    plancheLongueur: 250, plancheLargeur: 30,
    madrieurLongueur: 300, espacementMadriers: 50,
    espacementEtais: 50, volumeBenne: 0,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const longueur = data.longueur/100, largeur = data.largeur/100;
    const hauteurHourdis = data.hauteurHourdis/100, epaisseurDalleCompression = data.epaisseurDalleCompression/100;
    const largeurNervure = data.largeurNervure/100, espacementNervures = data.espacementNervures/100;
    const longueurCC = data.longueurCorpsCreux/100, largeurCC = data.largeurCorpsCreux/100;
    const espacementAciersInf = data.espacementAciersInf/100;
    const plancheLongueur = data.plancheLongueur/100, plancheLargeur = data.plancheLargeur/100;
    const madrieurLongueur = data.madrieurLongueur/100, espacementMadriers = data.espacementMadriers/100;
    const espacementEtais = data.espacementEtais/100;
    if (!longueur || !largeur) return null;

    const epaisseurTotale = hauteurHourdis + epaisseurDalleCompression;
    const surface = round2(longueur * largeur);
    const nbNervures = Math.ceil(largeur / espacementNervures) + 1;
    const volumeNervures = round3(nbNervures * longueur * largeurNervure * hauteurHourdis);
    const volumeDalleComp = round3(longueur * largeur * epaisseurDalleCompression);
    const volumeTotal = round3(volumeNervures + volumeDalleComp);
    const ciment = round2((volumeTotal * data.dosage) / 50);
    const sable = round3(volumeTotal * 0.4);
    const gravier = round3(volumeTotal * 0.8);
    const benneSable = data.volumeBenne > 0 ? Math.ceil(sable / data.volumeBenne) : null;
    const benneGravier = data.volumeBenne > 0 ? Math.ceil(gravier / data.volumeBenne) : null;
    const surfaceCC = longueurCC * largeurCC;
    const corpsCreux = surfaceCC > 0 ? Math.ceil((longueur * largeur) / surfaceCC) : 0;
    const surfaceCoffrage = (longueur * largeur + 2 * (longueur + largeur) * epaisseurTotale) * 1.15;
    const surfacePlanche = plancheLongueur * plancheLargeur;
    const planches = surfacePlanche > 0 ? Math.ceil(surfaceCoffrage / surfacePlanche) : 0;
    const madriers = madrieurLongueur > 0 ? Math.ceil(((longueur / espacementMadriers) * 2 * largeur) / madrieurLongueur) : 0;
    const nEtais = Math.ceil(Math.floor(longueur / espacementMadriers) * Math.floor(largeur / espacementEtais));
    const cales = nEtais;
    const barresInfX = espacementAciersInf > 0 ? Math.ceil((longueur * largeur * 1.15) / (espacementAciersInf * 12)) : 0;
    const barresInfY = espacementAciersInf > 0 ? Math.ceil((largeur * longueur * 1.15) / (espacementAciersInf * 12)) : 0;
    const barresSupX = Math.ceil(barresInfX / 2);
    const barresSupY = Math.ceil(barresInfY / 2);
    return { surface, epaisseurTotale, nbNervures, volumeNervures, volumeDalleComp, volumeTotal,
      ciment, sable, gravier, benneSable, benneGravier, corpsCreux,
      planches, madriers, nEtais, cales, barresInfX, barresInfY, barresSupX, barresSupY };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-xs font-semibold text-accent">
        Dalle creuse (hourdis + nervures + dalle de compression)
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Largeur" unit="cm" value={data.largeur} onChange={v => update('largeur', v)} />
          <InputField label="Haut. hourdis" unit="cm" value={data.hauteurHourdis} onChange={v => update('hauteurHourdis', v)} />
          <InputField label="Dalle compression" unit="cm" value={data.epaisseurDalleCompression} onChange={v => update('epaisseurDalleCompression', v)} />
          <InputField label="Largeur nervure" unit="cm" value={data.largeurNervure} onChange={v => update('largeurNervure', v)} />
          <InputField label="Espac. nervures" unit="cm" value={data.espacementNervures} onChange={v => update('espacementNervures', v)} />
        </div>
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Corps creux (hourdis)</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Longueur corps creux" unit="cm" value={data.longueurCorpsCreux} onChange={v => update('longueurCorpsCreux', v)} />
          <InputField label="Largeur corps creux" unit="cm" value={data.largeurCorpsCreux} onChange={v => update('largeurCorpsCreux', v)} />
        </div>
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage & Étais</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Long. madrier" unit="cm" value={data.madrieurLongueur} onChange={v => update('madrieurLongueur', v)} />
          <InputField label="Espac. madriers" unit="cm" value={data.espacementMadriers} onChange={v => update('espacementMadriers', v)} />
          <InputField label="Espac. étais" unit="cm" value={data.espacementEtais} onChange={v => update('espacementEtais', v)} />
        </div>
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Armatures & Dosage</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Espac. lit inf." unit="cm" value={data.espacementAciersInf} onChange={v => update('espacementAciersInf', v)} />
          <InputField label="Espac. lit sup." unit="cm" value={data.espacementAciersSup} onChange={v => update('espacementAciersSup', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>
      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-muted/30 rounded-lg p-3 text-sm space-y-1">
            <div><span className="text-muted-foreground">Surface : </span><strong>{result.surface} m²</strong></div>
            <div><span className="text-muted-foreground">Épaisseur totale : </span><strong>{round2(result.epaisseurTotale * 100)} cm</strong></div>
            <div><span className="text-muted-foreground">Nervures : </span><strong>{result.nbNervures}</strong></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume béton total" value={result.volumeTotal} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div><ResultCard label="Sable" value={result.sable} unit="m³" highlight />{result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable > 1 ? 's' : ''}</p>}</div>
            <div><ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />{result.benneGravier && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravier} benne{result.benneGravier > 1 ? 's' : ''}</p>}</div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Corps creux" value={result.corpsCreux} unit="pièces" highlight />
            <ResultCard label="Planches" value={result.planches} unit="pièces" highlight />
            <ResultCard label="Madriers" value={result.madriers} unit="pièces" highlight />
            <ResultCard label="Étais" value={result.nEtais} unit="pièces" highlight />
          </div>
          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Armatures</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit inférieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresInfX} barres</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresInfY} barres</strong></div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit supérieur (½)</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresSupX} barres</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresSupY} barres</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}