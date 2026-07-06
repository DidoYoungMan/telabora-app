import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useJournalStore, JournalStatut } from '@/store/journalStore';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ExportButton } from '@/components/shared/ExportButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { BookOpen, Plus, Sun, Cloud, CloudRain, CloudLightning, Send, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Meteo } from '@/types';

const METEO_ICONS: Record<Meteo, React.ReactNode> = {
  soleil: <Sun className="w-4 h-4 text-amber-400" />,
  nuageux: <Cloud className="w-4 h-4 text-slate-400" />,
  pluie: <CloudRain className="w-4 h-4 text-blue-400" />,
  orage: <CloudLightning className="w-4 h-4 text-purple-400" />,
};

const STATUT_BADGE: Record<JournalStatut, { status: 'confirme' | 'en_attente' | 'rejete'; label: string }> = {
  brouillon: { status: 'en_attente', label: 'Brouillon' },
  soumis: { status: 'en_attente', label: 'Soumis' },
  confirme: { status: 'confirme', label: 'Confirmé' },
  modification_demandee: { status: 'rejete', label: 'Modification demandée' },
};

export default function JournalPage() {
  const { id } = useParams<{ id: string }>();
  const { entries, addEntry, updateStatut, confirmer } = useJournalStore();
  const chantierId = id || 'ch-1';
  const journalEntries = entries.filter((e) => e.chantierId === chantierId);

  const [showNewEntry, setShowNewEntry] = useState(false);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);
  const [newContenu, setNewContenu] = useState('');
  const [newMeteo, setNewMeteo] = useState<Meteo>('soleil');
  const [newAvancement, setNewAvancement] = useState([40]);
  const [confirmCommentaire, setConfirmCommentaire] = useState('');

  const handleCreate = () => {
    if (!newContenu.trim()) { toast.error('Le contenu est requis'); return; }
    addEntry({
      _id: `jrn-${Date.now()}`,
      chantierId,
      date: new Date().toISOString().slice(0, 10),
      contenu: newContenu,
      meteo: newMeteo,
      avancement: newAvancement[0],
      createdBy: 'user-2',
      statut: 'brouillon',
      transmisAuMaitre: false,
    });
    setShowNewEntry(false);
    setNewContenu('');
    toast.success('Entrée de journal créée');
  };

  const handleSoumettre = (id: string) => {
    updateStatut(id, 'soumis');
    toast.success('Journal soumis au surveillant');
  };

  const handleConfirmer = (id: string, approve: boolean) => {
    confirmer(id, approve, confirmCommentaire, approve ? undefined : confirmCommentaire);
    setShowConfirm(null);
    setConfirmCommentaire('');
    toast.success(approve ? 'Journal confirmé et transmis' : 'Modification demandée');
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold">Journal du Chantier</h1>
          <div className="flex gap-2">
            <ExportButton filename="journal-Telabora" title="Journal du chantier Telabora" format="pdf" rows={journalEntries.map((e) => ({ Date: e.date, Météo: e.meteo, Avancement: `${e.avancement}%`, Statut: e.statut, Contenu: e.contenu }))} />
            <Button onClick={() => setShowNewEntry(true)} size="sm">
              <Plus className="w-4 h-4 mr-1" /> Nouvelle entrée
            </Button>
          </div>
        </div>

        {journalEntries.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>Aucune entrée de journal</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {journalEntries.map((entry) => {
              const badge = STATUT_BADGE[entry.statut];
              return (
                <Card key={entry._id} className={entry.statut === 'modification_demandee' ? 'border-destructive/50' : ''}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">{entry.date}</span>
                        {METEO_ICONS[entry.meteo]}
                        <Badge variant="outline" className="text-xs font-mono">{entry.avancement}%</Badge>
                      </div>
                      <StatusBadge status={badge.status} label={badge.label} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed">{entry.contenu}</p>

                    {entry.statut === 'modification_demandee' && entry.confirmationSurveillant?.motifModification && (
                      <div className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                        <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                          <AlertTriangle className="w-4 h-4" /> Modification demandée
                        </div>
                        <p className="text-sm mt-1 text-muted-foreground">{entry.confirmationSurveillant.motifModification}</p>
                      </div>
                    )}

                    {entry.transmisAuMaitre && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-emerald-500">
                        <Eye className="w-3 h-3" /> Transmis au maître d'ouvrage
                      </div>
                    )}

                    <div className="mt-3 flex gap-2">
                      {(entry.statut === 'brouillon' || entry.statut === 'modification_demandee') && (
                        <Button size="sm" onClick={() => handleSoumettre(entry._id)}>
                          <Send className="w-3 h-3 mr-1" /> Soumettre
                        </Button>
                      )}
                      {entry.statut === 'soumis' && (
                        <Button size="sm" variant="outline" onClick={() => setShowConfirm(entry._id)}>
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Confirmer
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* New Entry Dialog */}
      <Dialog open={showNewEntry} onOpenChange={setShowNewEntry}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Nouvelle Entrée de Journal</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Météo</Label>
              <Select value={newMeteo} onValueChange={(v) => setNewMeteo(v as Meteo)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="soleil">☀️ Soleil</SelectItem>
                  <SelectItem value="nuageux">☁️ Nuageux</SelectItem>
                  <SelectItem value="pluie">🌧️ Pluie</SelectItem>
                  <SelectItem value="orage">⛈️ Orage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Avancement ({newAvancement[0]}%)</Label>
              <Slider value={newAvancement} onValueChange={setNewAvancement} max={100} step={1} className="mt-2" />
            </div>
            <div>
              <Label>Rapport du jour</Label>
              <Textarea
                value={newContenu}
                onChange={(e) => setNewContenu(e.target.value)}
                placeholder="Décrivez les activités, observations et problèmes du jour..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewEntry(false)}>Annuler</Button>
            <Button onClick={handleCreate}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={!!showConfirm} onOpenChange={() => setShowConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirmer le journal</DialogTitle></DialogHeader>
          <div>
            <Label>Commentaire</Label>
            <Textarea value={confirmCommentaire} onChange={(e) => setConfirmCommentaire(e.target.value)} placeholder="Commentaire ou motif de modification..." />
          </div>
          <DialogFooter>
            <Button variant="destructive" onClick={() => showConfirm && handleConfirmer(showConfirm, false)}>
              Demander modification
            </Button>
            <Button onClick={() => showConfirm && handleConfirmer(showConfirm, true)}>Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
