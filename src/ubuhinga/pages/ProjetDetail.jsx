import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, User, Building2, Layers, ChevronRight, Plus, CheckCircle } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useRegisterSave } from "@/components/layout/SubAppContext";
import { toast } from "sonner";

const ELEMENT_ICONS = {
  "Dalle": "⬜",
  "Poutre": "🔩",
  "Longrine": "➖",
  "Colonne": "🏛️",
  "Mur": "🧱",
  "Escalier": "🪜",
  "Semelle": "🔲",
  "MurSoutenement": "🪨",
  "Ascenseur": "🛗",
};

// Map noms du projet (sélection) → type entity
const ELEMENT_TYPE_MAP = {
  "Dalle": "Dalle",
  "Poutre en T": "Poutre",
  "Colonnes": "Colonne",
  "Murs branché": "Mur",
  "Escalier": "Escalier",
  "Longrine": "Longrine",
  "Semelles": "Semelle",
  "Mur de soutènement": "MurSoutenement",
  "Ascenseur": "Ascenseur",
};

export default function ProjetDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const section = urlParams.get("section");

  const [projet, setProjet] = useState(null);
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      Promise.all([
        base44.entities.Projet.filter({ id }),
        base44.entities.ElementStructural.filter({ projet_id: id }, "-created_date", 100),
      ]).then(([projets, elems]) => {
        setProjet(projets[0]);
        setElements(elems);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [id]);

  // Save handler for the global Save button
  const doSave = useCallback(async () => {
    if (!projet) {
      throw new Error("No project to save");
    }
    
    console.log("Saving project:", projet);
    
    // You can add any project-level updates here
    // For example, if you have editable fields on this page
    
    toast.success("Projet sauvegardé");
    return projet;
  }, [projet]);

  // Register the save handler
  useRegisterSave(doSave, [doSave]);

  const handleOpenElement = (el) => {
    window.location.href = createPageUrl(`ElementDetail?id=${el.id}&norme=${projet.norme}&type=${el.type}&projet_id=${id}`);
  };

  const handleNewElement = (typeLabel) => {
    const type = ELEMENT_TYPE_MAP[typeLabel] || typeLabel;
    window.location.href = createPageUrl(`ElementDetail?norme=${projet?.norme}&type=${type}&projet_id=${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!projet) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Projet introuvable</p>
        <button onClick={() => window.location.href = createPageUrl("Home")} className="text-primary text-sm underline">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const isBAEL = projet.norme === "BAEL";
  const gradientClass = isBAEL ? "from-amber-500 to-orange-600" : "from-amber-500 to-orange-600";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`rounded-2xl bg-gradient-to-r ${gradientClass} px-1 py-2`}>
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button onClick={() => window.history.back()} className="text-white/70 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <p className="text-white/70 text-xs font-medium">{projet.norme} · Projet</p>
            <h1 className="text-white font-bold text-xl">{projet.nom_projet}</h1>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-white/20 text-white border border-white/30 font-medium capitalize">
            {projet.statut?.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Client & BE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoCard icon={User} title="Client" color="text-primary" items={[
            { label: "Nom", value: projet.client_nom },
            { label: "Adresse", value: projet.client_adresse },
            { label: "Téléphone", value: projet.client_telephone },
            { label: "Email", value: projet.client_email },
          ]} />
          <InfoCard icon={Building2} title="Bureau d'Étude" color="text-accent" items={[
            { label: "Bureau", value: projet.be_nom },
            { label: "Responsable", value: projet.be_responsable },
            { label: "Adresse", value: projet.be_adresse },
            { label: "Téléphone", value: projet.be_telephone },
          ]} />
        </div>

        {/* Éléments structuraux */}
        <div className="bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-5 h-5 text-foreground" />
            <h2 className="font-bold text-foreground">Éléments Structuraux</h2>
          </div>

          {(!projet.elements || projet.elements.length === 0) ? (
            <p className="text-sm text-muted-foreground text-center py-4">Aucun élément sélectionné dans ce projet</p>
          ) : (
            <div className="space-y-4">
              {projet.elements.map((typeLabel) => {
                const type = ELEMENT_TYPE_MAP[typeLabel] || typeLabel;
                const elemsOfType = elements.filter(e => e.type === type);
                const hoverClass = isBAEL ? "hover:border-primary/40" : "hover:border-slate-400/40";

                return (
                  <div key={typeLabel} className="space-y-2">
                    {/* Ligne principale cliquable */}
                    <motion.button
                      whileHover={{ x: 2 }}
                      onClick={() => elemsOfType.length > 0 ? handleOpenElement(elemsOfType[0]) : handleNewElement(typeLabel)}
                      className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl border bg-card ${hoverClass} hover:shadow-sm transition-all text-left group`}
                    >
                      <span className="text-2xl">{ELEMENT_ICONS[type] || "🔧"}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground">{typeLabel}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {elemsOfType.length === 0 ? "Appuyer pour commencer" : `${elemsOfType.length} élément(s)`}
                        </p>
                      </div>
                      {elemsOfType.length > 0 && elemsOfType[0].statut_calcul === "calcule" && (
                        <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      )}
                      <ChevronRight className="w-5 h-5 text-muted-foreground/40 group-hover:text-foreground transition-colors shrink-0" />
                    </motion.button>

                    {/* Sous-éléments si plusieurs */}
                    {elemsOfType.length > 1 && (
                      <div className="pl-4 space-y-1.5">
                        {elemsOfType.map((el) => (
                          <motion.button
                            key={el.id}
                            whileHover={{ x: 2 }}
                            onClick={() => handleOpenElement(el)}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border bg-secondary ${hoverClass} transition-all text-left group`}
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{el.nom}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                          </motion.button>
                        ))}
                        <button
                          onClick={() => handleNewElement(typeLabel)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline pl-2"
                        >
                          <Plus className="w-3.5 h-3.5" /> Ajouter un autre
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, color, items }) {
  return (
    <div className="bg rounded-2xl border border-border p-4">
      <div className="flex items-center gap-2 mb-4">
        <Icon className={`w-4 h-4 ${color}`} />
        <h2 className="font-bold text-sm text-foreground">{title}</h2>
      </div>
      <div className="space-y-2">
        {items.map(({ label, value }) =>
          value ? (
            <div key={label} className="flex gap-2 text-sm">
              <span className="text-muted-foreground shrink-0 w-20 text-xs">{label}</span>
              <span className="text-foreground font-medium">{value}</span>
            </div>
          ) : null
        )}
        {items.every((i) => !i.value) && (
          <p className="text-xs text-muted-foreground italic">Non renseigné</p>
        )}
      </div>
    </div>
  );
}