import { useState } from 'react';
import { StockEntry, StockType } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface StockEntryFormProps {
  chantierId: string;
  onSubmit: (entry: StockEntry) => void;
  onCancel: () => void;
}

export function StockEntryForm({ chantierId, onSubmit, onCancel }: StockEntryFormProps) {
  const [type, setType] = useState<StockType>('entree_fournisseur');
  const [materiau, setMateriau] = useState('');
  const [unite, setUnite] = useState('sac');
  const [quantite, setQuantite] = useState('');
  const [prixUnitaire, setPrixUnitaire] = useState('');
  const [fournisseur, setFournisseur] = useState('');
  const [facture, setFacture] = useState('');

  const submit = () => {
    const qty = Number(quantite);
    const price = Number(prixUnitaire || 0);
    onSubmit({
      _id: `stk-${Date.now()}`,
      chantierId,
      date: new Date().toISOString().slice(0, 10),
      type,
      materiau: materiau.trim(),
      unite,
      quantite: qty,
      prixUnitaire: type === 'entree_fournisseur' ? price : undefined,
      prixTotal: type === 'entree_fournisseur' ? qty * price : undefined,
      nomFournisseur: fournisseur.trim() || undefined,
      noFacture: facture.trim() || undefined,
      createdBy: 'user-4',
      statut: 'en_attente',
      visibleMaitre: false,
    });
  };

  return (
    <div className="space-y-3">
      <div><Label>Type</Label><Select value={type} onValueChange={(v) => setType(v as StockType)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="entree_fournisseur">Entrée fournisseur</SelectItem><SelectItem value="entree_retour">Retour chantier</SelectItem><SelectItem value="sortie">Sortie stock</SelectItem></SelectContent></Select></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Matériau</Label><Input value={materiau} onChange={(e) => setMateriau(e.target.value)} placeholder="Ciment CPA 45" /></div><div><Label>Unité</Label><Input value={unite} onChange={(e) => setUnite(e.target.value)} placeholder="sac, m³, kg" /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Quantité</Label><Input type="number" value={quantite} onChange={(e) => setQuantite(e.target.value)} /></div><div><Label>Prix unitaire</Label><Input type="number" value={prixUnitaire} onChange={(e) => setPrixUnitaire(e.target.value)} disabled={type === 'sortie'} /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Fournisseur</Label><Input value={fournisseur} onChange={(e) => setFournisseur(e.target.value)} disabled={type === 'sortie'} /></div><div><Label>N° facture</Label><Input value={facture} onChange={(e) => setFacture(e.target.value)} disabled={type === 'sortie'} /></div></div>
      <div className="flex justify-end gap-2"><Button variant="outline" onClick={onCancel}>Annuler</Button><Button onClick={submit} disabled={!materiau.trim() || !Number(quantite)}>Enregistrer</Button></div>
    </div>
  );
}