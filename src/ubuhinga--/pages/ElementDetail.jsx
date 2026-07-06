import { useState, useEffect } from "react";
import { ArrowLeft, Pencil, Check } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import ElementStages from "../components/elements/ElementStages";

export default function ElementDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const elementId = urlParams.get("id");
  const norme = urlParams.get("norme") || "BAEL";
  const type = urlParams.get("type") || "Dalle";
  const projetId = urlParams.get("projet_id");

  const [element, setElement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nom, setNom] = useState("");

  useEffect(() => {
    const init = async () => {
      if (elementId) {
        // Charger l'élément existant
        const data = await base44.entities.ElementStructural.filter({ id: elementId });
        const el = data[0] || null;
        setElement(el);
        setNom(el?.nom || "");
      } else {
        // Créer automatiquement un nouvel élément
        if (!projetId) {
          setLoading(false);
          return;
        }
        const newEl = await base44.entities.ElementStructural.create({
          projet_id: projetId,
          norme,
          type,
          nom: `${type} 1`,
          donnees_entree: {},
          statut_calcul: "non_calcule",
        });
        setElement(newEl);
        setNom(newEl.nom);
        // Mettre à jour l'URL sans recharger la page
        window.history.replaceState(
          null, "",
          `?id=${newEl.id}&norme=${norme}&type=${type}&projet_id=${projetId}`
        );
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleSaveName = async () => {
    if (!element || !nom.trim()) return;
    await base44.entities.ElementStructural.update(element.id, { nom: nom.trim() });
    setElement((prev) => ({ ...prev, nom: nom.trim() }));
    setEditingName(false);
  };

  const handleSaveStage = async (stageKey, value) => {
    if (!element) return;
    const updated = {
      ...element,
      donnees_entree: { ...(element.donnees_entree || {}), [stageKey]: value },
    };
    await base44.entities.ElementStructural.update(element.id, {
      donnees_entree: updated.donnees_entree,
    });
    setElement(updated);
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
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button
            onClick={() => window.location.href = createPageUrl(`ProjetDetail?id=${projetId}`)}
            className="text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 flex items-center gap-3">
            <div>
              <p className="text-white/70 text-xs font-medium">{norme} · {type}</p>
              {editingName ? (
                <input
                  autoFocus
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                  className="bg-white/20 text-white font-bold text-xl rounded-lg px-2 py-0.5 border border-white/40 focus:outline-none w-64"
                />
              ) : (
                <h1 className="text-white font-bold text-xl">{element?.nom}</h1>
              )}
            </div>
            {editingName ? (
              <button onClick={handleSaveName} className="text-white/80 hover:text-white mt-4">
                <Check className="w-5 h-5" />
              </button>
            ) : (
              <button onClick={() => setEditingName(true)} className="text-white/50 hover:text-white mt-4">
                <Pencil className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Étapes */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-5"
        >
          <ElementStages element={element} norme={norme} onSave={handleSaveStage} />
        </motion.div>
      </div>
    </div>
  );
}