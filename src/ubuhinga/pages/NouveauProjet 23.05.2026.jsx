import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, User, Building2, CheckSquare, Square, Save } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useRegisterSave } from "@/components/layout/SubAppContext";
import { toast } from "sonner";

const ELEMENTS = ["Dalle", "Poutre en T", "Colonnes", "Murs branché", "Escalier", "Longrine", "Semelles", "Mur de soutènement", "Ascenseur"];

const sections = [
  { key: "client", label: "Présentation du Client", icon: User, color: "text-primary" },
  { key: "be", label: "Bureau d'Étude", icon: Building2, color: "text-accent" },
];

export default function NouveauProjet() {
  const urlParams = new URLSearchParams(window.location.search);
  const norme = urlParams.get("norme") || "BAEL";

  const [step, setStep] = useState(0); // 0=client, 1=be, 2=elements
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    nom_projet: "",
    client_nom: "",
    client_adresse: "",
    client_telephone: "",
    client_email: "",
    be_nom: "",
    be_responsable: "",
    be_adresse: "",
    be_telephone: "",
    be_email: "",
    elements: [],
  });

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleElement = (el) => {
    setForm((prev) => ({
      ...prev,
      elements: prev.elements.includes(el)
        ? prev.elements.filter((e) => e !== el)
        : [...prev.elements, el],
    }));
  };

  const doSave = useCallback(async () => {
    if (!form.nom_projet) {
      throw new Error("Le nom du projet est requis");
    }
    console.log("XXNSOEJROUEORUIRYW---projet--form",form)
    const projet = await base44.entities.Projet.create({ ...form, app: "ubuhinga", norme, statut: "en_cours" });
    console.log("XXNSOEJROUEORUIRYW---projet--AFTER CREATION",projet)
    return projet;
  }, [form, norme]);

  useRegisterSave(doSave, [doSave]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const projet = await doSave();
      console.log("XXNSOEJROUEORUIRYW---SAVED",projet)
      window.location.href = createPageUrl(`ProjetDetail?id=${projet.id}`);
    } catch (e) {
      toast.error(e?.message || "Erreur lors de la création");
      setSaving(false);
    }
  };

  const isBAEL = norme === "BAEL";
  const gradientClass = isBAEL ? "from-blue-700 via-primary to-blue-500" : "from-slate-700 via-slate-600 to-slate-500";
  const btnClass = isBAEL ? "gradient-steel" : "gradient-concrete";

  const stepLabels = ["Client", "Bureau d'Étude", "Éléments"];

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className={`bg-gradient-to-r ${gradientClass} px-4 py-5`}>
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => window.location.href = createPageUrl("Home")}
            className="text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-white/70 text-xs font-medium">{norme} · Nouveau Projet</p>
            <h1 className="text-white font-bold text-lg">{form.nom_projet || "Sans titre"}</h1>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Nom du projet */}
        {step === 0 && (
          <div className="mb-6">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Nom du projet *</label>
            <input
              value={form.nom_projet}
              onChange={(e) => set("nom_projet", e.target.value)}
              placeholder="Ex: Immeuble R+3 — Dakar"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>
        )}

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {stepLabels.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                onClick={() => setStep(i)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  step === i
                    ? isBAEL ? "bg-primary text-white" : "bg-slate-600 text-white"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${step > i ? "bg-green-500 text-white" : step === i ? "bg-white/20 text-white" : "bg-muted-foreground/20 text-muted-foreground"}`}>
                  {step > i ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < stepLabels.length - 1 && <div className="w-6 h-px bg-border" />}
            </div>
          ))}
        </div>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>

          {/* STEP 0: Client */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-5">
                <User className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold">Présentation du Client</h2>
              </div>
              <FormField label="Nom / Raison sociale" value={form.client_nom} onChange={(v) => set("client_nom", v)} placeholder="Ex: SARL BTP Construct" />
              <FormField label="Adresse" value={form.client_adresse} onChange={(v) => set("client_adresse", v)} placeholder="Ex: Rue 12, Plateau, Dakar" />
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Téléphone" value={form.client_telephone} onChange={(v) => set("client_telephone", v)} placeholder="+221 77 000 00 00" />
                <FormField label="Email" value={form.client_email} onChange={(v) => set("client_email", v)} placeholder="client@email.com" />
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={() => setStep(1)} className={`${btnClass} text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity`}>
                  Suivant →
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: Bureau d'étude */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-5">
                <Building2 className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-bold">Bureau d'Étude</h2>
              </div>
              <FormField label="Nom du bureau d'étude" value={form.be_nom} onChange={(v) => set("be_nom", v)} placeholder="Ex: BET Structure Plus" />
              <FormField label="Maître / Responsable" value={form.be_responsable} onChange={(v) => set("be_responsable", v)} placeholder="Ex: Ing. Amadou Diallo" />
              <FormField label="Adresse" value={form.be_adresse} onChange={(v) => set("be_adresse", v)} placeholder="Ex: Almadies, Dakar" />
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Téléphone" value={form.be_telephone} onChange={(v) => set("be_telephone", v)} placeholder="+221 33 000 00 00" />
                <FormField label="Email" value={form.be_email} onChange={(v) => set("be_email", v)} placeholder="be@email.com" />
              </div>
              <div className="flex justify-between pt-2">
                <button onClick={() => setStep(0)} className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                  ← Retour
                </button>
                <button onClick={() => setStep(2)} className={`${btnClass} text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity`}>
                  Suivant →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Éléments */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="mb-5">
                <h2 className="text-lg font-bold mb-1">Éléments Structuraux</h2>
                <p className="text-sm text-muted-foreground">Sélectionnez les éléments à dimensionner dans ce projet.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ELEMENTS.map((el) => {
                  const selected = form.elements.includes(el);
                  return (
                    <button
                      key={el}
                      onClick={() => toggleElement(el)}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all duration-150 ${
                        selected
                          ? isBAEL
                            ? "border-primary bg-primary/5 shadow-sm shadow-primary/10"
                            : "border-slate-500 bg-slate-500/5 shadow-sm"
                          : "border-border bg-card hover:border-muted-foreground/40 hover:bg-secondary"
                      }`}
                    >
                      {selected
                        ? <CheckSquare className={`w-5 h-5 shrink-0 ${isBAEL ? "text-primary" : "text-slate-600"}`} />
                        : <Square className="w-5 h-5 shrink-0 text-muted-foreground/40" />
                      }
                      <span className={`text-sm font-medium ${selected ? "text-foreground" : "text-muted-foreground"}`}>{el}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between pt-4">
                <button onClick={() => setStep(1)} className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                  ← Retour
                </button>
                <div className="flex items-center gap-3">
                  {/* <button
                    onClick={async () => { setSaving(true); try { await doSave(); toast.success("Projet sauvegardé"); } catch (e) { toast.error(e?.message || "Erreur"); } finally { setSaving(false); } }}
                    disabled={saving || !form.nom_projet}
                    className="flex items-center gap-2 border border-border bg-card text-foreground px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-secondary disabled:opacity-50 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Enregistrement..." : "Sauvegarder"}
                  </button> */}
                  <button
                    onClick={handleSave}
                    disabled={saving || !form.nom_projet}
                    // className={`flex items-center gap-2 ${btnClass} text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity`}
                     className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-50"
        
                 >
                    <Save className="w-4 h-4" />
                    {saving ? "Enregistrement..." : "Créer le projet"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground/50"
      />
    </div>
  );
}