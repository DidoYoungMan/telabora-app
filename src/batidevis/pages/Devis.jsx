import { useState, useRef } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Gros œuvre
import TerrassementForm from "../components/terrassement/TerrassementForm";
import MurBancheForm from "../components/elevation/MurBancheForm";
import DalleCreuseForm from "../components/plancher/DalleCreuseForm";
import SemelleIsolee from "../components/fondation/SemelleIsolee";
import SemelleFilante from "../components/fondation/SemelleFilante";
import FondationFilante from "../components/fondation/FondationFilante";
import Longrine from "../components/longrine/LongrineForm";
import ColonneForm from "../components/colonne/ColonneForm";
import ElevationForm from "../components/elevation/ElevationForm";
import ChainageSupForm from "../components/chainagesup/ChainageSupForm";
import NervureForm from "../components/plancher/NervureForm";
import DalleForm from "../components/plancher/DalleForm";
import EscalierForm from "../components/escalier/EscalierForm";
import CheneauForm from "../components/cheneau/CheneauForm";
import AcrotereForm from "../components/acrotere/AcrotereForm";
import FermesForm from "../components/charpente/FermesForm";
import RampantsForm from "../components/charpente/RampantsForm";
import PannesForm from "../components/charpente/PannesForm";
import ToitureForm from "../components/toiture/ToitureForm";

// Second œuvre
import PlafondForm from "../components/plafond/PlafondForm";
import CrepissageForm from "../components/crepissage/CrepissageForm";
import RejointoyageForm from "../components/rejointoyage/RejointoyageForm";
import PavementForm from "../components/pavement/PavementForm";
import TrottoirForm from "../components/trottoir/TrottoirForm";

import ReportButton from "../components/ReportButton";

const GROS_OEUVRE = [
  {
    id: "terrassement", number: "1", title: "Terrassements",
    subsections: [
      { id: "terrassement_form", letter: "A", title: "Terrassement", component: TerrassementForm },
    ],
  },
  {
    id: "fondation", number: "2", title: "Fondation",
    subsections: [
      { id: "semelle_isolee", letter: "A", title: "Semelle isolée", component: SemelleIsolee },
      { id: "semelle_filante", letter: "B", title: "Semelle filante", component: SemelleFilante },
      { id: "fondation_filante", letter: "C", title: "Fondation filante", component: FondationFilante },
    ],
  },
  {
    id: "longrine", number: "3", title: "Longrine / Chaînage inférieur",
    subsections: [
      { id: "longrine_form", letter: "A", title: "Longrine / Chaînage", component: Longrine },
    ],
  },
  {
    id: "colonnes", number: "4", title: "Colonnes",
    subsections: [
      { id: "colonne_form", letter: "A", title: "Colonnes", component: ColonneForm },
    ],
  },
  {
    id: "elevation", number: "5", title: "Élévation des murs",
    subsections: [
      { id: "elev_brique_cuite", letter: "A", title: "Briques cuites (75% maç. / 25% mortier)", component: ElevationForm, props: { typeMateriau: 'brique_cuite' } },
      { id: "elev_brique_adobe", letter: "B", title: "Briques adobe (85% maç. / 15% mortier)", component: ElevationForm, props: { typeMateriau: 'brique_adobe' } },
      { id: "elev_bloc", letter: "C", title: "Blocs (85% maç. / 15% mortier)", component: ElevationForm, props: { typeMateriau: 'bloc' } },
      { id: "elev_banche", letter: "D", title: "Mur banché", component: MurBancheForm },
    ],
  },
  {
    id: "chainage_sup", number: "6", title: "Chaînage supérieur",
    subsections: [
      { id: "chainage_sup_form", letter: "A", title: "Chaînage supérieur", component: ChainageSupForm },
    ],
  },
  {
    id: "plancher", number: "7", title: "Plancher",
    subsections: [
      { id: "nervure", letter: "A", title: "Nervure / Retombée", component: NervureForm },
      { id: "dalle", letter: "B", title: "Dalle pleine", component: DalleForm },
      { id: "dalle_creuse", letter: "C", title: "Dalle creuse (hourdis)", component: DalleCreuseForm },
    ],
  },
  {
    id: "escalier", number: "8", title: "Escalier",
    subsections: [
      { id: "escalier_form", letter: "A", title: "Escalier", component: EscalierForm },
    ],
  },
  {
    id: "cheneau", number: "9", title: "Chéneau / Créneau",
    subsections: [
      { id: "cheneau_form", letter: "A", title: "Chéneau / Créneau", component: CheneauForm },
    ],
  },
  {
    id: "acrotere", number: "10", title: "Acrotère",
    subsections: [
      { id: "acrotere_form", letter: "A", title: "Acrotère", component: AcrotereForm },
    ],
  },
  {
    id: "charpente", number: "11", title: "Charpente",
    subsections: [
      { id: "fermes", letter: "A", title: "Fermes", component: FermesForm },
      { id: "rampants", letter: "B", title: "Rampants", component: RampantsForm },
      { id: "pannes", letter: "C", title: "Pannes", component: PannesForm },
    ],
  },
  {
    id: "toiture", number: "12", title: "Toiture",
    subsections: [
      { id: "toiture_form", letter: "A", title: "Toiture", component: ToitureForm },
    ],
  },
];

const SECOND_OEUVRE = [
  {
    id: "plafond", number: "1", title: "Plafond",
    subsections: [
      { id: "plafond_form", letter: "A", title: "Plafond", component: PlafondForm },
    ],
  },
  {
    id: "crepissage", number: "2", title: "Crépissage",
    subsections: [
      { id: "crep_form", letter: "A", title: "Crépissage (1 ou 2 côtés)", component: CrepissageForm },
    ],
  },
  {
    id: "rejointoyage", number: "4", title: "Rejointoyage",
    subsections: [
      { id: "rejoint_form", letter: "A", title: "Rejointoyage", component: RejointoyageForm },
    ],
  },
  {
    id: "pavement", number: "5", title: "Pavement / Revêtement du sol",
    subsections: [
      { id: "pavement_form", letter: "A", title: "Pavement / Revêtement", component: PavementForm },
    ],
  },
  {
    id: "trottoir", number: "6", title: "Trottoir",
    subsections: [
      { id: "trottoir_form", letter: "A", title: "Trottoir", component: TrottoirForm },
    ],
  },
];

function SubsectionItem({ sub, checked, onToggle }) {
  const Comp = sub.component;
  const compProps = sub.props || {};
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className={cn(
          "w-full flex items-center gap-3 px-5 py-2 text-left transition-colors",
          checked ? "bg-primary/5" : "bg-card hover:bg-muted/50"
        )}
      >
        <div className={cn(
          "h-5 w-5 rounded flex items-center justify-center border-2 transition-colors shrink-0",
          checked ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/40"
        )}>
          {checked && <span className="text-[10px] font-bold">✓</span>}
        </div>
        <span className={cn("text-sm font-semibold", checked ? "text-primary" : "text-foreground/70")}>
          {sub.letter}. {sub.title}
        </span>
      </button>
      {checked && (
        <div className="border-t border-border bg-background/50 p-5">
          <Comp {...compProps} />
        </div>
      )}
    </div>
  );
}

function Section({ section }) {
  const [expanded, setExpanded] = useState(false);
  const [checked, setChecked] = useState({});
  const toggleSub = (id) => setChecked(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="rounded-2xl border border-border overflow-hidden shadow-sm">
      <button
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "w-full flex items-center gap-4 px-2 py-1 text-left transition-colors",
          expanded ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted/60"
        )}
      >
        <div className={cn(
          "h-9 w-9 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 transition-colors",
          expanded ? "bg-white/20 text-white" : "bg-primary text-primary-foreground"
        )}>
          {section.number}
        </div>
        <span className="font-bold text-lg flex-1">{section.title}</span>
        {expanded
          ? <ChevronDown className="h-5 w-5 opacity-60" />
          : <ChevronRight className="h-5 w-5 opacity-40" />}
      </button>
      {expanded && (
        <div className="p-4 space-y-3 bg-muted/20">
          {section.subsections.map((sub) => (
            <SubsectionItem
              key={sub.id} sub={sub}
              checked={!!checked[sub.id]}
              onToggle={() => toggleSub(sub.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Partie({ label, color, sections }) {
  return (
    <div className="space-y-4">
      <div className={cn("rounded-2xl px-3 py-2 flex items-center gap-3", color)}>
        <span className="font-extrabold text-xl text-white">{label}</span>
      </div>
      {sections.map((section) => (
        <Section key={section.id} section={section} />
      ))}
    </div>
  );
}

export default function Devis() {
  const reportRef = useRef(null);
  return (
    <div className="max-w-4xl mx-auto" ref={reportRef}>
      {/* <div className="mb-5"> */}
        {/* <h1 className="text-xl font-extrabold tracking-tight mb-1">Manuel de Chantier</h1> */}
        {/* <p className="text-muted-foreground text-sm">Sélectionnez les ouvrages, puis saisissez les dimensions pour obtenir le devis automatique.</p> */}
      {/* </div> */}

      <div className="space-y-10">
        <Partie label="GROS ŒUVRE" color="bg-primary" sections={GROS_OEUVRE} />
        <Partie label="SECOND ŒUVRE" color="bg-accent" sections={SECOND_OEUVRE} />
      </div>

      <ReportButton contentRef={reportRef} />


       
    </div>
  );
}