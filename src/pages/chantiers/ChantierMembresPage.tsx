import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useChantierStore } from '@/store/chantierStore';
import { ROLE_LABELS, ROLES_BY_MODE } from '@/constants/roles';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Copy, Users } from 'lucide-react';
import { toast } from 'sonner';
import { UserRole } from '@/types';

export default function ChantierMembresPage() {
  const { id } = useParams<{ id: string }>();
  const chantiers = useChantierStore((s) => s.chantiers);
  const chantier = chantiers.find((c) => c._id === id);
  const [showInvite, setShowInvite] = useState(false);

  if (!chantier) {
    return <AppLayout><div className="text-center py-12 text-muted-foreground">Chantier introuvable</div></AppLayout>;
  }

  const inviteLink = `${window.location.origin}/join/${chantier.inviteToken}`;

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold">Gestion des Membres</h1>
          <Button onClick={() => setShowInvite(true)} size="sm">
            <UserPlus className="w-4 h-4 mr-1" /> Inviter
          </Button>
        </div>

        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Membre</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Date d'ajout</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chantier.membres.map((m) => (
                  <TableRow key={m.userId}>
                    <TableCell className="font-medium">{m.userId}</TableCell>
                    <TableCell><RoleBadge role={m.role} /></TableCell>
                    <TableCell className="font-mono text-xs">{m.dateAjout}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Roles actifs */}
        <Card>
          <CardHeader><CardTitle className="text-base">Rôles actifs</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {chantier.rolesActifs.map((r) => (
                <RoleBadge key={r} role={r} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent>
          <DialogHeader><DialogTitle>Inviter un membre</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Code d'invitation</Label>
              <div className="flex gap-2 mt-1">
                <Input readOnly value={chantier.idCode} className="font-mono" />
                <Button variant="outline" onClick={() => { navigator.clipboard.writeText(chantier.idCode); toast.success('Code copié'); }}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div>
              <Label>Lien d'invitation</Label>
              <div className="flex gap-2 mt-1">
                <Input readOnly value={inviteLink} className="text-xs" />
                <Button variant="outline" onClick={() => { navigator.clipboard.writeText(inviteLink); toast.success('Lien copié'); }}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowInvite(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
