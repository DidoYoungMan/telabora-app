import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import InputField from "../InputField";

export default function PignonsList({ items, onAdd, onRemove, onUpdate }) {
  return (
    <div className="bg-card rounded-xl border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm text-foreground/80">Pignons</h3>
        <Button variant="outline" size="sm" onClick={onAdd} className="h-8 text-xs gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Ajouter
        </Button>
      </div>
      {items.length === 0 && <p className="text-xs text-muted-foreground italic">Aucun pignon ajouté</p>}
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex items-end gap-3 p-3 rounded-lg bg-muted/50">
            <div className="w-20">
              <InputField label="Nombre" value={item.nombre} onChange={v => onUpdate(i, 'nombre', v)} min={1} />
            </div>
            <div className="flex-1">
              <InputField label="Base" unit="cm" value={item.base} onChange={v => onUpdate(i, 'base', v)} />
            </div>
            <div className="flex-1">
              <InputField label="Hauteur" unit="cm" value={item.hauteur} onChange={v => onUpdate(i, 'hauteur', v)} />
            </div>
            <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10 shrink-0" onClick={() => onRemove(i)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}