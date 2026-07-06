import { base44 } from '@/api/base44Client';
import { BACKEND_TO_USE } from '@/api/base44/config';

/**
 * Helpers Zustand <-> Base44.
 *
 * Règle: si BACKEND_TO_USE === 'AXIOS' et que la requête échoue,
 * on retombe sur les données mock fournies. En mode BROWSER, on
 * persiste/lit dans le localStorage (et on sème les mocks au 1er run).
 */

const seeded = new Set<string>();

/** Garantit la présence de `_id` (les stores utilisent `_id`, base44 utilise `id`). */
const ensureId = <T extends Record<string, any>>(row: T): T =>
  ({ ...row, _id: (row as any)._id || (row as any).id }) as T;

export async function fetchEntity<T>(entity: string, mocks: T[]): Promise<T[]> {
  try {
    let rows = (await base44.entities[entity].list()) as T[];
    if (BACKEND_TO_USE === 'BROWSER' && (!rows || rows.length === 0) && !seeded.has(entity)) {
      seeded.add(entity);
      try {
        await base44.entities[entity].bulkCreate(mocks as any);
        rows = (await base44.entities[entity].list()) as T[];
      } catch {
        return mocks;
      }
    }
    return rows && rows.length ? rows.map(ensureId) : mocks;
  } catch (err) {
    if (BACKEND_TO_USE === 'AXIOS') {
      console.warn(`[base44/${entity}] backend AXIOS indisponible — données simulées`, err);
      return mocks;
    }
    console.error(`[base44/${entity}] erreur backend`, err);
    return mocks;
  }
}

export async function createEntity<T extends Record<string, any>>(
  entity: string,
  data: T,
): Promise<T> {
  try {
    return (await base44.entities[entity].create(data)) as T;
  } catch (err) {
    if (BACKEND_TO_USE === 'AXIOS') {
      console.warn(`[base44/${entity}] create indisponible — donnée gardée localement`, err);
      return data;
    }
    throw err;
  }
}

export async function updateEntity<T extends Record<string, any>>(
  entity: string,
  id: string,
  patch: Partial<T>,
): Promise<Partial<T>> {
  try {
    const out = (await base44.entities[entity].update(id, patch as any)) as Partial<T> | null;
    return out || patch;
  } catch (err) {
    if (BACKEND_TO_USE === 'AXIOS') {
      console.warn(`[base44/${entity}] update indisponible — patch local`, err);
      return patch;
    }
    throw err;
  }
}

export async function deleteEntity(entity: string, id: string): Promise<boolean> {
  try {
    return await base44.entities[entity].delete(id);
  } catch (err) {
    if (BACKEND_TO_USE === 'AXIOS') {
      console.warn(`[base44/${entity}] delete indisponible`, err);
      return false;
    }
    throw err;
  }
}