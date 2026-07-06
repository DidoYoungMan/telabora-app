import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { hydrateStores } from "@/store/_autoHydrate";

hydrateStores();

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import JoinPage from "./pages/auth/JoinPage";
import HomePage from "./pages/HomePage";
import AppPresentationPage from "./pages/AppPresentationPage";
import WelcomePage from "./pages/WelcomePage";
import EnDeveloppementPage from "./pages/EnDeveloppementPage";
import { SubAppLayout } from "./components/layout/SubAppLayout";
// BâtiDevis (ported from Base44, layout & design preserved)
import BdDevis from "./batidevis/pages/Devis";
import BdDashboard from "./batidevis/pages/Dashboard";
import BdFondation from "./batidevis/pages/Fondation";
import BdLongrine from "./batidevis/pages/Longrine";
import BdElevation from "./batidevis/pages/Elevation";
import BdNouveauProjet from "./batidevis/pages/NouveauProjet";
// Ubuhinga Structure (ported from Base44, layout & design preserved)
import UbHome from "./ubuhinga/pages/Home";
import UbNormeProjects from "./ubuhinga/pages/NormeProjects";
import UbNouveauProjet from "./ubuhinga/pages/NouveauProjet";
import UbProjetDetail from "./ubuhinga/pages/ProjetDetail";
import UbNormeElements from "./ubuhinga/pages/NormeElements";
import UbElementDetail from "./ubuhinga/pages/ElementDetail";
import DashboardPage from "./pages/dashboard/DashboardPage";
import NouveauChantierPage from "./pages/chantiers/NouveauChantierPage";
import ChantierDetailPage from "./pages/chantiers/ChantierDetailPage";
import ChantierMembresPage from "./pages/chantiers/ChantierMembresPage";
import ChantierParametresPage from "./pages/chantiers/ChantierParametresPage";
import StockPage from "./pages/stock/StockPage";
import PresencesPage from "./pages/presences/PresencesPage";
import JournalPage from "./pages/journal/JournalPage";
import OrdresPage from "./pages/ordres/OrdresPage";
import DepensesPage from "./pages/depenses/DepensesPage";
import ProfilPage from "./pages/profil/ProfilPage";
import NotFound from "./pages/NotFound";

import PublierAnnoncePage from "./pages/PublierAnnoncePage";
const queryClient = new QueryClient();

function BdLayout({ children }: { children: React.ReactNode }) {
  return (
    <SubAppLayout
    appId="batidevis"
      appName="BâtiDevis"
      appColor="from-blue-500 to-indigo-600"
      newProjectPath="/apps/batidevis/NouveauProjet"
      nav={[
        { to: "/apps/batidevis/Dashboard", label: "Tableau de bord" },
        { to: "/apps/batidevis/Devis", label: "Devis" },
        { to: "/apps/batidevis/Fondation", label: "Fondation" },
        { to: "/apps/batidevis/Longrine", label: "Longrine" },
        { to: "/apps/batidevis/Elevation", label: "Élévation" },
        { to: "/apps/batidevis", label: "À propos" },
      ]}
    >
      {children}
    </SubAppLayout>
  );
}

function UbLayout({ children }: { children: React.ReactNode }) {
  return (
    <SubAppLayout
     appId="ubuhinga"
      appName="Ubuhinga Structure"
      appColor="from-cyan-600 to-blue-700"
      newProjectPath="/apps/ubuhinga/NouveauProjet"
      nav={[
        // { to: "/apps/ubuhinga/Home", label: "Accueil" },
        // { to: "/apps/ubuhinga/NormeProjects?norme=BAEL", label: "Projets BAEL" },
        // { to: "/apps/ubuhinga/NormeProjects?norme=DIN", label: "Projets DIN" },
        // { to: "/apps/ubuhinga/NouveauProjet", label: "Nouveau projet" },
        { to: "/apps/ubuhinga", label: "À propos" },
      ]}
    >
      {children}
    </SubAppLayout>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Landing de bienvenue (1ʳᵉ visite) */}
      <Route path="/" element={<WelcomePage />} />
      {/* Hub des applications — protégé */}
      <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/join" element={<JoinPage />} />
      <Route path="/join/:token" element={<JoinPage />} />
 {/* Publier une annonce / actualité */}
      <Route path="/annonces/publier" element={<ProtectedRoute><PublierAnnoncePage /></ProtectedRoute>} />

      {/* App Telabora (existante) */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/profil" element={<ProtectedRoute><ProfilPage /></ProtectedRoute>} />
      <Route path="/chantiers/nouveau" element={<ProtectedRoute><NouveauChantierPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id" element={<ProtectedRoute><ChantierDetailPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/membres" element={<ProtectedRoute><ChantierMembresPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/parametres" element={<ProtectedRoute><ChantierParametresPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/stock" element={<ProtectedRoute><StockPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/presences" element={<ProtectedRoute><PresencesPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/journal" element={<ProtectedRoute><JournalPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/ordres" element={<ProtectedRoute><OrdresPage /></ProtectedRoute>} />
      <Route path="/chantiers/:id/depenses" element={<ProtectedRoute><DepensesPage /></ProtectedRoute>} />

      {/* Telabora — en développement */}
      <Route path="/apps/telabora/coming-soon" element={<ProtectedRoute><EnDeveloppementPage appName="Telabora" /></ProtectedRoute>} />

      {/* App BâtiDevis — Devis & Avant-Métré (Base44 ported) — accès libre pour le moment */}
      <Route path="/apps/batidevis/Devis" element={<ProtectedRoute><BdLayout><BdDevis /></BdLayout></ProtectedRoute>} />
      {/* <Route path="/apps/batidevis/Dashboard" element={<ProtectedRoute><BdLayout><BdDashboard /></BdLayout></ProtectedRoute>} />
      <Route path="/apps/batidevis/Fondation" element={<ProtectedRoute><BdLayout><BdFondation /></BdLayout></ProtectedRoute>} />
      <Route path="/apps/batidevis/Longrine" element={<ProtectedRoute><BdLayout><BdLongrine /></BdLayout></ProtectedRoute>} />
      <Route path="/apps/batidevis/Elevation" element={<ProtectedRoute><BdLayout><BdElevation /></BdLayout></ProtectedRoute>} /> */}

<Route path="/apps/batidevis/NouveauProjet" element={<ProtectedRoute><BdLayout><BdNouveauProjet /></BdLayout></ProtectedRoute>} />


      {/* App Ubuhinga Structure — BAEL/DIN (Base44 ported) — accès libre pour le moment */}
      <Route path="/apps/ubuhinga/Home" element={<ProtectedRoute><UbLayout><UbHome /></UbLayout></ProtectedRoute>} />
      <Route path="/apps/ubuhinga/din/coming-soon" element={<ProtectedRoute><EnDeveloppementPage appName="Calcul DIN" /></ProtectedRoute>} />
      <Route path="/apps/ubuhinga/NormeProjects" element={<ProtectedRoute><UbLayout><UbNormeProjects /></UbLayout></ProtectedRoute>} />
      <Route path="/apps/ubuhinga/NouveauProjet" element={<ProtectedRoute><UbLayout><UbNouveauProjet /></UbLayout></ProtectedRoute>} />
      <Route path="/apps/ubuhinga/ProjetDetail" element={<ProtectedRoute><UbLayout><UbProjetDetail /></UbLayout></ProtectedRoute>} />
      <Route path="/apps/ubuhinga/NormeElements" element={<ProtectedRoute><UbLayout><UbNormeElements /></UbLayout></ProtectedRoute>} />
      <Route path="/apps/ubuhinga/ElementDetail" element={<ProtectedRoute><UbLayout><UbElementDetail /></UbLayout></ProtectedRoute>} />

      {/* Présentations publiques (doit rester APRÈS les routes spécifiques) */}
      <Route path="/apps/:appId" element={<AppPresentationPage />} />



      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
