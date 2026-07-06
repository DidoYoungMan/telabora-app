import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";

const ELEMENTS = [
  { label: "Dalle", type: "Dalle", icon: "⬜" },
  { label: "Poutre en T", type: "Poutre", icon: "🔩" },
  { label: "Colonnes", type: "Colonne", icon: "🏛️" },
  { label: "Murs branché", type: "Mur", icon: "🧱" },
  { label: "Escalier", type: "Escalier", icon: "🪜" },
  { label: "Longrine", type: "Longrine", icon: "➖" },
  { label: "Semelles", type: "Semelle", icon: "🔲" },
];

export default function NormeElements() {
  const urlParams = new URLSearchParams(window.location.search);
  const norme = urlParams.get("norme") || "BAEL";

  const [projetId, setProjetId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Projet.filter({ norme }, "-created_date", 1)
      .then(async (projets) => {
        if (projets.length > 0) {
          setProjetId(projets[0].id);
        } else {
          const projet = await base44.entities.Projet.create({
            nom_projet: `Projet ${norme}`,
            norme,
            statut: "en_cours",
            elements: ELEMENTS.map((e) => e.label),
          });
          setProjetId(projet.id);
        }
        setLoading(false);
      });
  }, [norme]);

  const handleOpenElement = async (el) => {
    const existing = await base44.entities.ElementStructural.filter({
      projet_id: projetId,
      type: el.type,
    });
    if (existing.length > 0) {
      window.location.href = createPageUrl(
        `ElementDetail?id=${existing[0].id}&norme=${norme}&type=${el.type}&projet_id=${projetId}`
      );
    } else {
      window.location.href = createPageUrl(
        `ElementDetail?norme=${norme}&type=${el.type}&projet_id=${projetId}`
      );
    }
  };

  const isBAEL = norme === "BAEL";
  const gradientClass = isBAEL
    ? "from-blue-700 via-primary to-blue-500"
    : "from-slate-700 via-slate-600 to-slate-500";

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientClass} px-4 py-6`}>
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => window.location.href = createPageUrl("Home")}
            className="text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">
              Norme {norme}
            </p>
            <h1 className="text-white font-bold text-xl">Éléments Structuraux</h1>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 gap-3">
          {ELEMENTS.map((el, i) => (
            <motion.button
              key={el.type}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ x: 4 }}
              onClick={() => handleOpenElement(el)}
              className={`flex items-center gap-5 px-6 py-5 rounded-2xl border border-border bg-card hover:shadow-md transition-all text-left group ${isBAEL ? "hover:border-primary/40" : "hover:border-slate-400/40"}`}
            >
              <span className="text-3xl">{el.icon}</span>
              <div className="flex-1">
                <p className="font-bold text-foreground text-base">{el.label}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  1. Prédim. · 2. Descente · 3. Dim. · 4. Aciers
                </p>
              </div>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${isBAEL ? "bg-primary/10 text-primary" : "bg-slate-500/10 text-slate-600"}`}
              >
                <span className="text-lg font-bold">›</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}