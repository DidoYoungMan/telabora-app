import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HardHat, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export default function JoinPage() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const navigate = useNavigate();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    toast.success('Vous avez rejoint le chantier !');
    navigate('/dashboard');
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <HardHat className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold font-display">Telabora</h1>
        </div>
        <Card className="border shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Rejoindre un chantier</CardTitle>
            <CardDescription>Entrez le code d'invitation reçu</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code d'invitation</Label>
                <Input
                  id="code"
                  placeholder="Ex: WB3K9X2P"
                  className="text-center text-lg font-mono tracking-widest uppercase"
                  maxLength={8}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading || code.length < 8}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Rejoindre
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
