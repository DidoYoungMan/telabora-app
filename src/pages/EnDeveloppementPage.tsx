import { Link } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PublicHeader } from '@/components/layout/PublicHeader';

interface Props {
  appName?: string;
}

export default function EnDeveloppementPage({ appName = 'Cette application' }: Props) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-md text-center animate-fade-in">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center">
            <Construction className="w-11 h-11" />
          </div>
          <h1 className="text-3xl font-bold mb-3">{appName} arrive bientôt</h1>
          <p className="text-muted-foreground mb-8">
            Cette application est actuellement en développement. Notre équipe travaille à vous offrir une expérience complète très prochainement.
          </p>
          <Button asChild size="lg">
            <Link to="/home"><ArrowLeft className="w-4 h-4 mr-1" /> Retour aux applications</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}