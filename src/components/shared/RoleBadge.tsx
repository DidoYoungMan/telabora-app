import { UserRole } from '@/types';
import { ROLE_LABELS, ROLE_COLORS } from '@/constants/roles';
import { Badge } from '@/components/ui/badge';

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export function RoleBadge({ role, className = '' }: RoleBadgeProps) {
  return (
    <Badge variant="outline" className={`${ROLE_COLORS[role]} text-xs font-medium ${className}`}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}
