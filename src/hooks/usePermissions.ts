import { useMemo } from 'react';
import { Permission, UserRole } from '@/types';
import { PERMISSION_MAP } from '@/constants/roles';
import { useAuthStore } from '@/store/authStore';
import { useChantierStore } from '@/store/chantierStore';

export function usePermissions(chantierId?: string) {
  const user = useAuthStore((s) => s.user);
  const chantiers = useChantierStore((s) => s.chantiers);

  const { role, permissions } = useMemo(() => {
    if (!user || !chantierId) return { role: null, permissions: [] as Permission[] };

    const chantier = chantiers.find((c) => c._id === chantierId);
    if (!chantier) return { role: null, permissions: [] as Permission[] };

    const membre = chantier.membres.find((m) => m.userId === user._id);
    if (!membre) return { role: null, permissions: [] as Permission[] };

    const userRole: UserRole = membre.role;
    const perms = (Object.entries(PERMISSION_MAP) as [Permission, UserRole[]][])
      .filter(([, roles]) => roles.includes(userRole))
      .map(([perm]) => perm);

    return { role: userRole, permissions: perms };
  }, [user, chantierId, chantiers]);

  const hasPermission = (perm: Permission) => permissions.includes(perm);

  return { role, permissions, hasPermission };
}
