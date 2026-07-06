import { Link } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { Landmark, Layers, BrickWall, ArrowRight, PanelTop, FolderOpen, Plus } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import { base44 } from "@/api/base44Client";
import { ProjectCard } from "@/components/projects/ProjectCard";

const sections = [
  {
    title: "Fondation",
    description: "Semelle isolée, semelle filante, fondation filante — calcul des volumes, ciment, sable et gravier.",
    icon: Landmark,
    path: "/fondation",
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "Longrine / Chaînage Inférieur",
    description: "Coffrage, béton, aciers longitudinaux, cadres et épingles.",
    icon: Layers,
    path: "/longrine",
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Élévation du Mur",
    description: "Briques cuites, briques adobe, blocs — avec pignons et ouvertures.",
    icon: BrickWall,
    path: "/elevation",
    color: "bg-amber-500/10 text-amber-600",
  },
];

export default function Dashboard() {
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    base44.entities.Projet.filter({ app: "batidevis" }, "-created_date")
      .then((rows) => setProjets(rows || []))
      .catch(() => setProjets([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return (
    <div>
      <SectionHeader
        icon={PanelTop}
        title="Manuel de Chantier"
        subtitle="Devis détaillé — Avant-métré automatique"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link
            key={s.path}
            to={s.path}
            className="group block rounded-xl border bg-card p-6 hover:shadow-lg hover:border-accent/40 transition-all duration-300"
          >
            <div className={`h-12 w-12 rounded-xl ${s.color} flex items-center justify-center mb-4`}>
              <s.icon className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 group-hover:text-accent transition-colors">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">{s.description}</p>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-accent">
              Commencer <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      {/* Liste des projets */}
      <div className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2"><FolderOpen className="w-5 h-5" /> Mes projets</h2>
          <Link to="/apps/batidevis/NouveauProjet" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            <Plus className="w-4 h-4" /> Nouveau
          </Link>
        </div>
        {loading ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : projets.length === 0 ? (
          <div className="border border-dashed rounded-xl p-8 text-center text-sm text-muted-foreground">
            Aucun projet pour l'instant. Cliquez sur <strong>Nouveau</strong> pour en créer un.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {projets.map((p) => (
              <ProjectCard key={p.id || p._id} project={p} accent="accent" onChanged={reload} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}