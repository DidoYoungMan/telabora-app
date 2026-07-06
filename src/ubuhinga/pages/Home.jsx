import NormButtons from "../components/home/NormButtons";
import NewsSection from "../components/home/NewsSection";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, Plus, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { useSubAppOptional } from "@/components/layout/SubAppContext";


export default function Home() {
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
 const ctx = useSubAppOptional();

  const reload = useCallback(() => {
    setLoading(true);
    base44.entities.Projet.filter({ app: "ubuhinga" }, "-created_date")
      .then((rows) => setProjets(rows || []))
      .catch(() => setProjets([]))
      .finally(() => setLoading(false));

      ctx?.setCurrentProjectId("");
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const groups = { BAEL: [], DIN: [], Autres: [] };
  for (const p of projets) {
    if (p.norme === "BAEL") groups.BAEL.push(p);
    else if (p.norme === "DIN") groups.DIN.push(p);
    else groups.Autres.push(p);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      {/* <div className="border-b border-border/60 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md gradient-steel" />
            <span className="font-bold text-sm text-foreground">StructCalc</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">· Béton Armé</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
              BAEL · DIN
            </span>
            <span className="text-xs text-muted-foreground">v1.0</span>
          </div>
        </div>
      </div> */}

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-4 py-3 md:py-4 space-y-2">
        <NormButtons />

        {/* Liste des projets, groupés par norme */}
        <section className="mt-12 py-8 px-6 bg-card rounded-xl border border-border/60">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FolderOpen className="w-5 h-5" /> Mes projets
            </h2>
            <div className="flex items-center gap-3">
              <button 
                onClick={reload}
                className="flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
                title="Rafraîchir"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> 
                Rafraîchir
              </button>
              <Link to="/apps/ubuhinga/NouveauProjet" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                <Plus className="w-4 h-4" /> Nouveau
              </Link>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Chargement…</p>
          ) : projets.length === 0 ? (
            <div className="border border-dashed rounded-xl p-8 text-center text-sm text-muted-foreground">
              Aucun projet enregistré. Créez-en un nouveau pour commencer.
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groups).map(([cat, items]) => (
                items.length > 0 && (
                  <div key={cat}>
                    <h3 className="text-xs uppercase tracking-wider font-bold text-muted-foreground mb-3">
                      {cat} <span className="text-muted-foreground/60">({items.length})</span>
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((p) => (
                        <ProjectCard key={p.id || p._id} project={p} onChanged={reload} />
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
        </section>

        {/* <NewsSection /> */}
      </div>

      {/* Footer */}
      {/* <div className="border-t border-border/60 mt-8">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            © 2026 StructCalc · Tous droits réservés
          </p>
          <p className="text-xs text-muted-foreground">
            Conforme aux règles BAEL 91 rév. 99 et DIN 1045
          </p>
        </div>
      </div> */}
    </div>
  );
}