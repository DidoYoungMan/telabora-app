import { Link, useLocation } from "react-router-dom";
import { Landmark, Layers, BrickWall, PanelTop, Home, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Devis / Avant-Métré", path: "/", icon: Home },
];

export default function Sidebar({ onClose }) {
  const location = useLocation();

  return (
    <div className="h-full flex flex-col bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="p-6 pb-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <PanelTop className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-white">Manuel</h1>
              <p className="text-[11px] text-sidebar-foreground/60 tracking-wide uppercase">de Chantier</p>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden p-1.5 rounded-md hover:bg-sidebar-accent transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-sidebar-border" />

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40 px-3 mb-3">
          Ouvrages
        </p>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-white shadow-sm"
                  : "text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent/50"
              )}
            >
              <item.icon className={cn("h-4 w-4", isActive ? "text-sidebar-primary" : "")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <p className="text-[10px] text-sidebar-foreground/40 text-center">
          Devis & Avant-Métré v1.0
        </p>
      </div>
    </div>
  );
}