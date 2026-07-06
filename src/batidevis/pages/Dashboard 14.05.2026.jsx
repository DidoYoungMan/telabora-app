import { Link } from "react-router-dom";
import { Landmark, Layers, BrickWall, ArrowRight, PanelTop } from "lucide-react";
import SectionHeader from "../components/SectionHeader";

const sections = [
  {
    title: "Fondation",
    description: "Semelle isolée, semelle filante, fondation filante — calcul des volumes, ciment, sable et gravier.",
    icon: Landmark,
    path: "/apps/batidevis/Fondation",
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "Longrine / Chaînage Inférieur",
    description: "Coffrage, béton, aciers longitudinaux, cadres et épingles.",
    icon: Layers,
    path: "/apps/batidevis/Longrine",
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Élévation du Mur",
    description: "Briques cuites, briques adobe, blocs — avec pignons et ouvertures.",
    icon: BrickWall,
    path: "/apps/batidevis/Elevation",
    color: "bg-amber-500/10 text-amber-600",
  },
];

export default function Dashboard() {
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
    </div>
  );
}