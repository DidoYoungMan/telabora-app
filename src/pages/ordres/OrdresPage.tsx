import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useOrdreStore } from '@/store/ordreStore';
import { ROLE_LABELS } from '@/constants/roles';
import { ExportButton } from '@/components/shared/ExportButton';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { FileText, Plus, CheckCircle2, Clock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { UserRole } from '@/types';

export default function OrdresPage() {
  const { id } = useParams<{ id: string }>();
  const { ordres, addOrdre, approuver } = useOrdreStore();
  const chantierId = id || 'ch-1';
  const chantierOrdres = ordres.filter((o) => o.chantierId === chantierId);

  const [showNew, setShowNew] = useState(false);
  const [showApprove, setShowApprove] = useState<string | null>(null);
  const [newContenu, setNewContenu] = useState('');
  const [approveComment, setApproveComment] = useState('');

  const handleCreate = () => {
    if (!newContenu.trim()) { toast.error('Le contenu est requis'); return; }
    addOrdre({
      _id: `ord-${Date.now()}`,
      chantierId,
      date: new Date().toISOString().slice(0, 10),
      contenu: newContenu,
      auteur: 'user-5',
      auteurNom: 'Vous',
      approbations: [],
      touteApprouvations: false,
      visibleMaitre: false,
    });
    setShowNew(false);
    setNewContenu('');
    toast.success('Ordre créé');
  };

  const handleApprove = (ordreId: string) => {
    approuver(ordreId, {
      userId: 'user-2',
      role: 'chef_chantier',
      approuve: true,
      commentaire: approveComment,
      date: new Date().toISOString(),
    });
    setShowApprove(null);
    setApproveComment('');
    toast.success('Ordre approuvé');
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold">Livre des Ordres</h1>
          <div className="flex gap-2">
            <ExportButton filename="ordres-Telabora" title="Livre des ordres Telabora" format="pdf" rows={chantierOrdres.map((o) => ({ Date: o.date, Auteur: o.auteurNom, Visible: o.visibleMaitre ? 'Oui' : 'Non', Contenu: o.contenu }))} />
            <Button onClick={() => setShowNew(true)} size="sm">
              <Plus className="w-4 h-4 mr-1" /> Nouvel ordre
            </Button>
          </div>
        </div>

        {chantierOrdres.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>Aucun ordre émis</p>
            </CardContent>
          </Card>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />

            <div className="space-y-4">
              {chantierOrdres.map((ordre, idx) => (
                <div key={ordre._id} className="relative pl-10">
                  {/* Timeline dot */}
                  <div className={`absolute left-2.5 top-5 w-3 h-3 rounded-full border-2 ${
                    ordre.touteApprouvations ? 'bg-emerald-500 border-emerald-500' : 'bg-background border-primary'
                  }`} />

                  <Card className={ordre.touteApprouvations ? 'border-emerald-500/30' : ''}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="font-mono text-xs text-muted-foreground">{ordre.date}</span>
                          <p className="text-sm text-muted-foreground">Par {ordre.auteurNom}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {ordre.visibleMaitre ? (
                            <Badge className="bg-emerald-500/15 text-emerald-700 border border-emerald-200 text-xs">
                              <Eye className="w-3 h-3 mr-1" /> Visible
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              <EyeOff className="w-3 h-3 mr-1" /> Non visible
                            </Badge>
                          )}
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed mb-3">{ordre.contenu}</p>

                      {/* Approval bar */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {['chef_chantier', 'surveillant_permanent'].map((role) => {
                          const approval = ordre.approbations.find((a) => a.role === role);
                          return (
                            <div key={role} className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs border ${
                              approval?.approuve
                                ? 'bg-emerald-500/10 border-emerald-200 text-emerald-700'
                                : 'bg-muted/50 border-border text-muted-foreground'
                            }`}>
                              {approval?.approuve ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                              {ROLE_LABELS[role as UserRole]}
                            </div>
                          );
                        })}
                      </div>

                      {!ordre.touteApprouvations && (
                        <Button size="sm" variant="outline" onClick={() => setShowApprove(ordre._id)}>
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Approuver
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* New Ordre Dialog */}
      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvel Ordre de Service</DialogTitle></DialogHeader>
          <div>
            <Label>Contenu de l'ordre</Label>
            <Textarea value={newContenu} onChange={(e) => setNewContenu(e.target.value)} placeholder="Rédigez l'ordre de service..." rows={6} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNew(false)}>Annuler</Button>
            <Button onClick={handleCreate}>Créer l'ordre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={!!showApprove} onOpenChange={() => setShowApprove(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Approuver l'ordre</DialogTitle></DialogHeader>
          <div>
            <Label>Commentaire (optionnel)</Label>
            <Textarea value={approveComment} onChange={(e) => setApproveComment(e.target.value)} placeholder="Commentaire..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApprove(null)}>Annuler</Button>
            <Button onClick={() => showApprove && handleApprove(showApprove)}>Approuver</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
