import { Link, useLocation } from 'react-router-dom';
import { useChantierStore } from '@/store/chantierStore';
import { useAuthStore } from '@/store/authStore';
import { StatusBadge } from '@/components/shared/StatusBadge';
import {
  HardHat, LayoutDashboard, Package, Users, BookOpen,
  FileText, Receipt, Settings, Plus, LogIn, LogOut,
  ChevronLeft, ChevronRight, LayoutGrid,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const getNavItems = (chantierId?: string) => [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard' },
  ...(chantierId
    ? [
        { label: 'Stock', icon: Package, path: `/chantiers/${chantierId}/stock` },
        { label: 'Présences', icon: Users, path: `/chantiers/${chantierId}/presences` },
        { label: 'Journal', icon: BookOpen, path: `/chantiers/${chantierId}/journal` },
        { label: 'Livre des Ordres', icon: FileText, path: `/chantiers/${chantierId}/ordres` },
        { label: 'Dépenses', icon: Receipt, path: `/chantiers/${chantierId}/depenses` },
        { label: 'Paramètres', icon: Settings, path: `/chantiers/${chantierId}/parametres` },
      ]
    : []),
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { chantiers, activeChantier, setActiveChantier } = useChantierStore();
  const logout = useAuthStore((s) => s.logout);
  const navItems = getNavItems(activeChantier?._id);

  return (
    <aside
      className={cn(
        'h-screen sticky top-0 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border transition-all duration-300 shrink-0',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
            <HardHat className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="text-lg font-bold">Telabora</div>
              <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/60">Telabora</div>
            </div>
          )}
        </Link>
      </div>

      {/* Retour aux apps */}
      <Link
        to="/"
        className="mx-2 mt-2 flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
      >
        <LayoutGrid className="w-4 h-4 shrink-0" />
        {!collapsed && <span>Toutes les apps</span>}
      </Link>

      {/* Chantiers list */}
      {!collapsed && (
        <div className="px-3 py-3 border-b border-sidebar-border">
          <p className="text-xs font-medium text-sidebar-muted uppercase tracking-wider mb-2 px-1">Mes Chantiers</p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {chantiers.map((c) => (
              <button
                key={c._id}
                onClick={() => setActiveChantier(c)}
                className={cn(
                  'w-full text-left px-2 py-1.5 rounded-md text-sm flex items-center gap-2 transition-colors',
                  activeChantier?._id === c._id
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'hover:bg-sidebar-accent/50 text-sidebar-foreground'
                )}
              >
                <div className="w-2 h-2 rounded-full bg-status-confirmed shrink-0" />
                <span className="truncate">{c.nom}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-1 mt-2">
            <Button asChild variant="ghost" size="sm" className="flex-1 text-xs text-sidebar-foreground hover:bg-sidebar-accent">
              <Link to="/chantiers/nouveau"><Plus className="w-3 h-3 mr-1" />Nouveau</Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="flex-1 text-xs text-sidebar-foreground hover:bg-sidebar-accent">
              <Link to="/join"><LogIn className="w-3 h-3 mr-1" />Rejoindre</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent'
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-sidebar-border space-y-1">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent w-full transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-muted hover:bg-sidebar-accent w-full transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Réduire</span></>}
        </button>
      </div>
    </aside>
  );
}
