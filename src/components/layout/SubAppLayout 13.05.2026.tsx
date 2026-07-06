import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PublicHeader } from './PublicHeader';

interface NavItem { to: string; label: string; }

export function SubAppLayout({
  appName,
  appColor,
  nav,
  children,
}: {
  appName: string;
  appColor: string; // tailwind gradient classes
  nav: NavItem[];
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <div className={`bg-gradient-to-r ${appColor} text-white`}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button asChild size="sm" variant="ghost" className="text-white hover:bg-white/15 hover:text-white">
              <Link to="/"><LayoutGrid className="w-4 h-4" /> </Link>
            </Button>
            <div className="h-6 w-px bg-white/30" />
            <div className="font-bold truncate">{appName}</div>
          </div>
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
        </div>
      </div>
      <main className="flex-1 container mx-auto px-4 py-6">{children}</main>
    </div>
  );
}