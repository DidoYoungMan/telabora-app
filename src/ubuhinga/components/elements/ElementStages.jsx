import { useState } from "react";
import { Save, CheckCircle, Layers } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DalleBAELCalcul from "../dalle/DalleBAELCalcul";
import PoutreBAELCalcul from "../poutre/PoutreBAELCalcul";
import ColonneBAELCalcul from "../colonne/ColonneBAELCalcul";
import LongrineBAELCalcul from "../longrine/LongrineBAELCalcul";
import EscalierBAELCalcul from "../escalier/EscalierBAELCalcul";
import SemelleBAELCalcul from "../semelle/SemelleBAELCalcul";
import AscenseurBAELCalcul from "../ascenseur/AscenseurBAELCalcul";
import MurBancheBAELCalcul from "../murbanche/MurBancheBAELCalcul";

const STAGES = [
  { key: "predimensionnement", label: "Prédimensionnement", num: 1 },
  { key: "descente_charges", label: "Descente des charges", num: 2 },
  { key: "dimensionnement", label: "Dimensionnement", num: 3 },
  { key: "calcul_aciers", label: "Calcul des aciers", num: 4 },
];

export default function ElementStages({ element, norme, onSave }) {
  if (norme === "BAEL" && element?.type === "Dalle") {
    return <DalleBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Poutre") {
    return <PoutreBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Colonne") {
    return <ColonneBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Longrine") {
    return <LongrineBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Escalier") {
    return <EscalierBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Semelle") {
    return <SemelleBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Ascenseur") {
    return <AscenseurBAELCalcul element={element} onSave={onSave} />;
  }
  if (norme === "BAEL" && element?.type === "Mur") {
    return <MurBancheBAELCalcul element={element} onSave={onSave} />;
  }

  // Fallback générique (notes libres) pour les autres éléments
  const [activeStage, setActiveStage] = useState("predimensionnement");
  const [mobileStagesOpen, setMobileStagesOpen] = useState(false);
  const [drafts, setDrafts] = useState({
    predimensionnement: element?.donnees_entree?.predimensionnement || "",
    descente_charges: element?.donnees_entree?.descente_charges || "",
    dimensionnement: element?.donnees_entree?.dimensionnement || "",
    calcul_aciers: element?.donnees_entree?.calcul_aciers || "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isBAEL = norme === "BAEL";
  const accentBg = isBAEL ? "bg-primary" : "bg-slate-600";
  const accentText = isBAEL ? "text-primary" : "text-slate-600";
  const accentBorder = isBAEL ? "border-primary" : "border-slate-500";
  const accentBgLight = isBAEL ? "bg-primary/5 border-primary/20" : "bg-slate-500/5 border-slate-400/20";

  const handleSave = async () => {
    setSaving(true);
    await onSave(activeStage, drafts[activeStage]);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const isDirty = drafts[activeStage] !== (element?.donnees_entree?.[activeStage] || "");
  const activeInfo = STAGES.find((s) => s.key === activeStage);

  return (
    <div className="flex flex-col md:flex-row gap-5">
      {/* Desktop sidebar — sticky */}
      <div className="hidden md:block md:w-56 shrink-0">
        <div className="space-y-2 md:sticky md:top-4">
        {STAGES.map((stage) => {
          const isActive = activeStage === stage.key;
          const hasContent = !!(element?.donnees_entree?.[stage.key] || drafts[stage.key]);
          return (
            <button key={stage.key} onClick={() => setActiveStage(stage.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-150 ${isActive ? `${accentBgLight} ${accentBorder} shadow-sm` : "border-border bg-card hover:bg-secondary"}`}>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isActive ? `${accentBg} text-white` : "bg-secondary text-muted-foreground"}`}>{stage.num}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold leading-tight ${isActive ? accentText : "text-foreground"}`}>{stage.label}</p>
              </div>
              {hasContent && !isActive && <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />}
            </button>
          );
        })}
        </div>
      </div>

      {/* Floating stage selector (always visible, bottom-left, above quick actions FAB) */}
      <button
        type="button"
        onClick={() => setMobileStagesOpen(true)}
        className={`fixed bottom-24 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg flex items-center justify-center active:scale-95 transition hover:opacity-90`}
        aria-label="Choisir une étape"
        title="Choisir une étape"
      >
        <Layers className="w-6 h-6" />
      </button>
      <Dialog open={mobileStagesOpen} onOpenChange={setMobileStagesOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Étapes</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {STAGES.map((stage) => {
              const isActive = activeStage === stage.key;
              const hasContent = !!(element?.donnees_entree?.[stage.key] || drafts[stage.key]);
              return (
                <button
                  key={stage.key}
                  onClick={() => { setActiveStage(stage.key); setMobileStagesOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${isActive ? `${accentBgLight} ${accentBorder}` : "border-border bg-card hover:bg-secondary"}`}
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isActive ? `${accentBg} text-white` : "bg-secondary text-muted-foreground"}`}>{stage.num}</span>
                  <p className={`text-sm font-semibold flex-1 ${isActive ? accentText : "text-foreground"}`}>{stage.label}</p>
                  {hasContent && !isActive && <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1 flex flex-col gap-3">
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${accentBgLight} border ${accentBorder}`}>
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${accentBg} text-white`}>{activeInfo?.num}</span>
          <h3 className={`font-bold text-sm ${accentText}`}>{activeInfo?.label}</h3>
        </div>
        <textarea value={drafts[activeStage]}
          onChange={(e) => setDrafts((prev) => ({ ...prev, [activeStage]: e.target.value }))}
          placeholder={`Saisissez vos notes pour « ${activeInfo?.label} »...`}
          className="w-full flex-1 min-h-[280px] px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground/50 leading-relaxed" />
        <div className="flex justify-end">
          <button onClick={handleSave} disabled={saving || !isDirty}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${saved ? "bg-green-500 text-white" : isDirty ? `${accentBg} text-white hover:opacity-90` : "bg-secondary text-muted-foreground cursor-not-allowed"}`}>
            {saved ? <><CheckCircle className="w-4 h-4" /> Enregistré</> : <><Save className="w-4 h-4" /> {saving ? "Enregistrement..." : "Enregistrer"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}