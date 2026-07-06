import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Pencil, Check } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import ElementStages from "../components/elements/ElementStages";
import { useRegisterSave } from "@/components/layout/SubAppContext";
import { toast } from "sonner";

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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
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
      } catch (error) {
        console.error("Error initializing element:", error);
        toast.error("Erreur lors du chargement de l'élément");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [elementId, norme, type, projetId]);

  // Save handler for the global Save button
  const doSave = useCallback(async () => {
    if (!element) {
      throw new Error("No element to save");
    }
    
    console.log("Saving element:", element);
    
    // Save any pending name changes
    if (editingName && nom !== element.nom) {
      await base44.entities.ElementStructural.update(element.id, { nom: nom.trim() });
      setElement((prev) => ({ ...prev, nom: nom.trim() }));
      setEditingName(false);
      toast.success("Nom de l'élément sauvegardé");
    }
    
    toast.success("Élément sauvegardé");
    return element;
  }, [element, editingName, nom]);

  // Register the save handler
  useRegisterSave(doSave, [doSave]);

  const handleSaveName = async () => {
    if (!element || !nom.trim()) return;
    try {
      await base44.entities.ElementStructural.update(element.id, { nom: nom.trim() });
      setElement((prev) => ({ ...prev, nom: nom.trim() }));
      setEditingName(false);
      toast.success("Nom mis à jour");
    } catch (error) {
      console.error("Error saving name:", error);
      toast.error("Erreur lors de la mise à jour du nom");
    }
  };

  const handleSaveStage = async (stageKey, value) => {
    if (!element) return;
    try {
      const updated = {
        ...element,
        donnees_entree: { ...(element.donnees_entree || {}), [stageKey]: value },
      };
      await base44.entities.ElementStructural.update(element.id, {
        donnees_entree: updated.donnees_entree,
      });
      setElement(updated);
      // toast.success(`${stageKey} sauvegardé`);
      // toast.success(``);
    } catch (error) {
      console.error("Error saving stage:", error);
      toast.error("Erreur lors de la sauvegarde");
    }
  };

  const isBAEL = norme === "BAEL";
  const gradientClass = isBAEL
    ? "from-amber-500 to-orange-600"
    : "from-amber-500 to-orange-600";

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!element && !loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Élément introuvable</p>
        <button 
          onClick={() => window.location.href = createPageUrl(`ProjetDetail?id=${projetId}`)} 
          className="text-primary text-sm underline"
        >
          Retour au projet
        </button>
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
                  className="bg-white/20 text-white font-bold text-xl rounded-lg px-2 py-0.5 border border-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 w-64"
                />
              ) : (
                <h1 className="text-white font-bold text-xl">{element?.nom}</h1>
              )}
            </div>
            {editingName ? (
              <button onClick={handleSaveName} className="text-white/80 hover:text-white mt-4 transition-colors">
                <Check className="w-5 h-5" />
              </button>
            ) : (
              <button onClick={() => setEditingName(true)} className="text-white/50 hover:text-white mt-4 transition-colors">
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
          <ElementStages 
            element={element} 
            norme={norme} 
            onSave={handleSaveStage} 
          />
        </motion.div>
      </div>
    </div>
  );
}