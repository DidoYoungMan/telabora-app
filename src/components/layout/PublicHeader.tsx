import { Link, useNavigate } from 'react-router-dom';
import { HardHat, LogIn, LogOut, LayoutGrid, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import logo from '@/assets/Telabora-logo.png';

export function PublicHeader() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/home" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            {/* <HardHat className="w-5 h-5 text-primary-foreground" /> */}
            <img src={logo} alt="Telabora" className="w-25 h-25" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-lg">Telabora</div>
            {/* <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Suite BTP</div> */}
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/home"><LayoutGrid className="w-4 h-4" /> Applications</Link>
          </Button>
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{user?.prenom}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{user?.prenom} {user?.nom}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profil')}>Mon profil</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { logout(); navigate('/'); }}>
                  <LogOut className="w-4 h-4 mr-2" /> Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" onClick={() => navigate('/login')}>
              <LogIn className="w-4 h-4" /> Connexion
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}