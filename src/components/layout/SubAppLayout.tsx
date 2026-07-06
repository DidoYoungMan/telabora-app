import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "./PublicHeader";
import { SubAppProvider, useSubApp } from "./SubAppContext";

interface NavItem {
  to: string;
  label: string;
}

export function SubAppLayout({
  appId,
  appName,
  appColor,
  nav,
  newProjectPath,
  children,
}: {
  appId: string;
  appName: string;
  appColor: string; // tailwind gradient classes
  nav: NavItem[];
  newProjectPath: string;
  children: ReactNode;
}) {
  return (
    <SubAppProvider
      appId={appId}
      appName={appName}
      newProjectPath={newProjectPath}
    >
      <Inner appName={appName} appColor={appColor} nav={nav}>
        {children}
      </Inner>
      <footer className="bg-sidebar text-sidebar-foreground py-8 mt-10">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* <div className="text-sm">© 2026 Telabora · Contactez-nous sur Whatsapp  : <a href="tel:+257 62 198 887" className="text-primary hover:underline">+257 62 198 887</a></div>
           */}
          <div className="text-sm">
            © 2026 Telabora · Contactez-nous sur Whatsapp :
            <a
              href="https://api.whatsapp.com/send?phone=25762198887"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              +257 62 198 887
            </a>
          </div>
          <div className="text-xs text-sidebar-foreground/60">
            Telabora. Tous droits réservés. 
            {/* Conformité RGPD assurée. */}
          </div>
        </div>
      </footer>
    </SubAppProvider>
  );
}

function Inner({
  appName,
  appColor,
  nav,
  children,
}: {
  appName: string;
  appColor: string;
  nav: NavItem[];
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const { triggerSave, saving, newProjectPath } = useSubApp();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <div className={`bg-gradient-to-r ${appColor} text-white`}>
        <div className="container mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/15 hover:text-white"
            >
              <Link to="/home">
                <LayoutGrid className="w-4 h-4" /> Apps
              </Link>
            </Button>
            <div className="h-6 w-px bg-white/30" />
            <div className="font-bold truncate">{appName}</div>
          </div>
          {/* <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={triggerSave}
              disabled={saving}
              className="text-white hover:bg-white/15 hover:text-white"
            >
              <Save className="w-4 h-4" /> {saving ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
            <Button asChild size="sm" className="bg-white text-foreground hover:bg-white/90">
              <Link to={newProjectPath}><Plus className="w-4 h-4" /> Nouveau projet</Link>
            </Button>
          </div> */}
        </div>
        {/* <div className="container mx-auto px-4 pb-3">
          <nav className="flex items-center gap-1 overflow-x-auto">
            {nav.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                    active ? 'bg-white text-foreground' : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div> */}
      </div>
      <main className="flex-1 container mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
