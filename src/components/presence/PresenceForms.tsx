import { useState } from 'react';
import { Employe, Engin } from '@/store/presenceStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function EmployeForm({ onSubmit, onCancel }: { onSubmit: (employe: Employe) => void; onCancel: () => void }) {
  const [nom, setNom] = useState('');
  const [fonction, setFonction] = useState('');
  const [salaire, setSalaire] = useState('5000');
  return (
    <div className="space-y-3">
      <div><Label>Nom complet</Label><Input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Nom de l'employé" /></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Fonction</Label><Input value={fonction} onChange={(e) => setFonction(e.target.value)} placeholder="Maçon" /></div><div><Label>Salaire journalier</Label><Input type="number" value={salaire} onChange={(e) => setSalaire(e.target.value)} /></div></div>
      <div className="flex justify-end gap-2"><Button variant="outline" onClick={onCancel}>Annuler</Button><Button disabled={!nom.trim() || !fonction.trim()} onClick={() => onSubmit({ _id: `emp-${Date.now()}`, nomComplet: nom, fonction, salaireJournalier: Number(salaire), estPresent: false, confirmeParBiometrie: false })}>Ajouter</Button></div>
    </div>
  );
}

export function EnginForm({ onSubmit, onCancel }: { onSubmit: (engin: Engin) => void; onCancel: () => void }) {
  const [typeEngin, setTypeEngin] = useState('');
  const [marque, setMarque] = useState('');
  const [plaque, setPlaque] = useState('');
  const [tarif, setTarif] = useState('15000');
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><div><Label>Type</Label><Input value={typeEngin} onChange={(e) => setTypeEngin(e.target.value)} placeholder="Camion benne" /></div><div><Label>Marque</Label><Input value={marque} onChange={(e) => setMarque(e.target.value)} placeholder="Mercedes" /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Plaque</Label><Input value={plaque} onChange={(e) => setPlaque(e.target.value)} placeholder="AB-1234-CI" /></div><div><Label>Tarif / heure</Label><Input type="number" value={tarif} onChange={(e) => setTarif(e.target.value)} /></div></div>
      <div className="flex justify-end gap-2"><Button variant="outline" onClick={onCancel}>Annuler</Button><Button disabled={!typeEngin.trim() || !plaque.trim()} onClick={() => onSubmit({ _id: `eng-${Date.now()}`, typeEngin, marque, plaque, salaireParHeure: Number(tarif), dureeMinutes: 0, total: 0, statut: 'inactif' })}>Ajouter</Button></div>
    </div>
  );
}