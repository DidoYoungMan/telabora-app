import { Link, useLocation } from 'react-router-dom';
import { useChantierStore } from '@/store/chantierStore';
import { Package, Users, BookOpen, FileText, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MobileBottomNav() {
  const location = useLocation();
  const activeChantier = useChantierStore((s) => s.activeChantier);
  const id = activeChantier?._id;

  const items = [
    { label: 'Accueil', icon: LayoutDashboard, path: '/dashboard' },
    ...(id
      ? [
          { label: 'Stock', icon: Package, path: `/chantiers/${id}/stock` },
          { label: 'Présences', icon: Users, path: `/chantiers/${id}/presences` },
          { label: 'Journal', icon: BookOpen, path: `/chantiers/${id}/journal` },
          { label: 'Ordres', icon: FileText, path: `/chantiers/${id}/ordres` },
        ]
      : []),
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t z-50 safe-area-pb">
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors',
                isActive ? 'text-primary font-medium' : 'text-muted-foreground'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
