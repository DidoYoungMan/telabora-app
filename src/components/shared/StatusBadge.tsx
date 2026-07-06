import { Badge } from '@/components/ui/badge';
import { StockStatut } from '@/types';

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  confirme: { label: 'Confirmé', className: 'bg-status-confirmed/15 text-emerald-700 border-emerald-200' },
  en_attente: { label: 'En attente', className: 'bg-status-pending/15 text-amber-700 border-amber-200' },
  partiellement_confirme: { label: 'Partiel', className: 'bg-blue-500/15 text-blue-700 border-blue-200' },
  rejete: { label: 'Rejeté', className: 'bg-status-rejected/15 text-red-700 border-red-200' },
  actif: { label: 'Actif', className: 'bg-status-confirmed/15 text-emerald-700 border-emerald-200' },
  suspendu: { label: 'Suspendu', className: 'bg-status-pending/15 text-amber-700 border-amber-200' },
  termine: { label: 'Terminé', className: 'bg-muted text-muted-foreground' },
  brouillon: { label: 'Brouillon', className: 'bg-muted text-muted-foreground' },
  soumis: { label: 'Soumis', className: 'bg-blue-500/15 text-blue-700 border-blue-200' },
  modification_demandee: { label: 'Modification demandée', className: 'bg-status-rejected/15 text-red-700 border-red-200' },
};

export interface StatusBadgeProps {
  status: StockStatut | string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || { label: status, className: 'bg-muted text-muted-foreground' };
  return (
    <Badge variant="outline" className={`${config.className} text-xs font-medium ${className}`}>
      {label || config.label}
    </Badge>
  );
}
