import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";

export default function TerrassementForm() {
  const [mode, setMode] = useState("pente"); // "pente" | "horizontal"
  const [cotePente, setCotePente] = useState("longueur"); // quel côté suit la pente
  const [data, setData] = useState({
    longueur: 0, largeur: 0,
    pente: 0,         // en %
    hauteur: 0,       // hauteur à terrasser en cm
    foisonnement: 30, // %
    volumeBenne: 0,   // m³
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const L = data.longueur; // m (entrée directe en m)
    const l = data.largeur;  // m
    const Ht = data.hauteur; // m
    const pente = data.pente / 100; // décimal (ex: 15% → 0.15)
    const { foisonnement, volumeBenne } = data;

    if (!L || !l) return null;

    // Côté suivant la pente vs côté perpendiculaire
    const coteSuivant = cotePente === "longueur" ? L : l;
    const cotePerp = cotePente === "longueur" ? l : L;

    if (mode === "pente") {
      // Mode 1 : suivant la pente du terrain — calcul simple
      if (!Ht) return null;
      const volume = round3(L * l * Ht);
      const volumeFoisonne = round3(volume * (1 + foisonnement / 100));
      const bennes = volumeBenne > 0 ? Math.ceil(volumeFoisonne / volumeBenne) : null;
      return { mode: "pente", volume, volumeFoisonne, bennes };
    }

    // Mode 2 : rendre le terrain horizontal
    if (!pente || !Ht) return null;

    // Dh = dénivelé naturel du terrain sur le côté suivant la pente
    const Dh = coteSuivant * pente; // mètres

    if (Dh <= Ht) {
      // Tout en déblais — pas de remblais
      const volDeblais = round3((Dh * coteSuivant * cotePerp) / 2);
      const volDeblaisFoisonne = round3(volDeblais * (1 + foisonnement / 100));
      const volRemblais = 0;
      const volEvacuer = volDeblaisFoisonne;
      const bennesDeblais = volumeBenne > 0 ? Math.ceil(volDeblaisFoisonne / volumeBenne) : null;
      return {
        mode: "horizontal", Dh: round3(Dh), coteSuivant, cotePerp,
        volDeblais, volDeblaisFoisonne, volRemblais, volRemblaisFoisonne: 0,
        volEvacuer, bennesDeblais, bennesRemblais: null, bennesEvacuer: null,
        cas: "tout_deblais",
      };
    } else {
      // Déblais + remblais
      const DhDeblais = Ht / pente;
      const DHDeblais = Ht;

      const volDeblais = round3((DHDeblais * DhDeblais * cotePerp) / 2);
      const volDeblaisFoisonne = round3(volDeblais * (1 + foisonnement / 100));

      const DHRemblais = Dh - Ht;
      const DhRemblais = coteSuivant - DhDeblais;

      const volRemblais = round3((DHRemblais * DhRemblais * cotePerp) / 2);
      const volRemblaisFoisonne = round3(volRemblais * (1 + foisonnement / 100));

      // Volume à évacuer = déblais - remblais (si positif, sinon 0 à évacuer)
      const diffEvacuer = round3(volDeblaisFoisonne - volRemblaisFoisonne);
      const volEvacuer = diffEvacuer > 0 ? diffEvacuer : 0;

      const bennesDeblais = volumeBenne > 0 ? Math.ceil(volDeblaisFoisonne / volumeBenne) : null;
      const bennesRemblais = volumeBenne > 0 ? Math.ceil(volRemblaisFoisonne / volumeBenne) : null;
      const bennesEvacuer = volumeBenne > 0 && volEvacuer > 0 ? Math.ceil(volEvacuer / volumeBenne) : null;

      return {
        mode: "horizontal", Dh: round3(Dh), coteSuivant, cotePerp,
        DhDeblais: round3(DhDeblais), DHDeblais: round3(DHDeblais),
        DhRemblais: round3(DhRemblais), DHRemblais: round3(DHRemblais),
        volDeblais, volDeblaisFoisonne,
        volRemblais, volRemblaisFoisonne,
        volEvacuer, bennesDeblais, bennesRemblais, bennesEvacuer,
        cas: "deblais_remblais",
      };
    }
  }, [data, mode, cotePente]);

  return (
    <div className="space-y-6">
      {/* Mode */}
      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Mode de terrassement</h3>
        <div className="flex gap-2 flex-wrap">
          {[
            { key: "pente", label: "Suivant la pente du terrain" },
            { key: "horizontal", label: "Rendre le terrain horizontal" },
          ].map(m => (
            <button key={m.key} onClick={() => setMode(m.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${mode === m.key ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground/60 hover:bg-muted'}`}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Côté suivant la pente (seulement en mode horizontal) */}
      {mode === "horizontal" && (
        <div className="bg-c rounded-xl border p-2">
          <h3 className="font-semibold text-sm mb-4 text-foreground/80">Côté suivant la pente</h3>
          <div className="flex gap-2">
            {[
              { key: "longueur", label: "Longueur" },
              { key: "largeur", label: "Largeur" },
            ].map(c => (
              <button key={c.key} onClick={() => setCotePente(c.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${cotePente === c.key ? 'bg-accent text-accent-foreground border-accent' : 'bg-card border-border text-foreground/60 hover:bg-muted'}`}>
                {c.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Le côté perpendiculaire sera : <strong>{cotePente === "longueur" ? "Largeur" : "Longueur"}</strong>
          </p>
        </div>
      )}

      {/* Dimensions */}
      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions & Paramètres</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur (Lx)" unit="m" value={data.longueur} onChange={v => update('longueur', v)} step="0.1" />
          <InputField label="Largeur (Ly)" unit="m" value={data.largeur} onChange={v => update('largeur', v)} step="0.1" />
          <InputField label="Pente du terrain" unit="%" value={data.pente} onChange={v => update('pente', v)} step="0.1" />
          <InputField label="Hauteur à terrasser (Ht)" unit="m" value={data.hauteur} onChange={v => update('hauteur', v)} step="0.1" />
          <InputField label="Foisonnement" unit="%" value={data.foisonnement} onChange={v => update('foisonnement', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>

      {/* Résultats */}
      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>

          {result.mode === "pente" && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <ResultCard label="Volume déblais" value={result.volume} unit="m³" />
              <ResultCard label="Volume foisonné" value={result.volumeFoisonne} unit="m³" highlight />
              {result.bennes !== null && <ResultCard label="Nombre de bennes" value={result.bennes} unit="bennes" highlight />}
            </div>
          )}

          {result.mode === "horizontal" && (
            <>
              {/* Résumé topographique */}
              <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 text-sm space-y-1">
                <div><span className="text-muted-foreground">Dénivelé naturel (Dh) : </span><strong className="text-accent">{result.Dh} m</strong></div>
                <div><span className="text-muted-foreground">Cas : </span><strong>{result.cas === "tout_deblais" ? "Dénivelé ≤ Ht → Tout en déblais" : "Dénivelé > Ht → Déblais + Remblais"}</strong></div>
              </div>

              {/* Déblais */}
              <div className="bg-card rounded-xl border p-4">
                <h4 className="font-semibold text-sm mb-3 text-red-600">🔴 Déblais</h4>
                {result.cas === "deblais_remblais" && (
                  <div className="text-xs text-muted-foreground mb-3 space-y-0.5">
                    <div>DH déblais = {result.DHDeblais} m &nbsp;|&nbsp; Dh déblais = {result.DhDeblais} m</div>
                  </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <ResultCard label="Volume déblais" value={result.volDeblais} unit="m³" />
                  <ResultCard label="Vol. foisonné déblais" value={result.volDeblaisFoisonne} unit="m³" highlight />
                  {result.bennesDeblais !== null && <ResultCard label="Bennes déblais" value={result.bennesDeblais} unit="bennes" highlight />}
                </div>
              </div>

              {/* Remblais */}
              {result.cas === "deblais_remblais" && (
                <div className="bg-card rounded-xl border p-4">
                  <h4 className="font-semibold text-sm mb-3 text-blue-600">🔵 Remblais</h4>
                  <div className="text-xs text-muted-foreground mb-3 space-y-0.5">
                    <div>DH remblais = {result.DHRemblais} m &nbsp;|&nbsp; Dh remblais = {result.DhRemblais} m</div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <ResultCard label="Volume remblais" value={result.volRemblais} unit="m³" />
                    <ResultCard label="Vol. foisonné remblais" value={result.volRemblaisFoisonne} unit="m³" highlight />
                    {result.bennesRemblais !== null && <ResultCard label="Bennes remblais" value={result.bennesRemblais} unit="bennes" highlight />}
                  </div>
                </div>
              )}

              {/* Volume à évacuer */}
              <div className="bg-card rounded-xl border p-4">
                <h4 className="font-semibold text-sm mb-3 text-foreground/80">🚛 Volume net à évacuer</h4>
                <p className="text-xs text-muted-foreground mb-3">Vol. foisonné déblais − Vol. foisonné remblais</p>
                <div className="grid grid-cols-2 gap-3">
                  <ResultCard label="Volume à évacuer" value={result.volEvacuer} unit="m³" highlight />
                  {result.bennesEvacuer !== null && <ResultCard label="Bennes à évacuer" value={result.bennesEvacuer} unit="bennes" highlight />}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}