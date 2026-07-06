import { STORAGE_PREFIX } from './config';

/**
 * Browser localStorage backend that mirrors Base44 entity semantics.
 * Each entity stored as JSON array under `${STORAGE_PREFIX}${entityName}`.
 */

type Row = Record<string, any>;

const read = (entity: string): Row[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + entity);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const write = (entity: string, rows: Row[]) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_PREFIX + entity, JSON.stringify(rows));
};

const uid = () =>
  'b44_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const matches = (row: Row, query: Row): boolean => {
  if (!query) return true;
  return Object.entries(query).every(([k, v]) => {
    if (v && typeof v === 'object' && '$in' in v) return (v as any).$in.includes(row[k]);
    return row[k] === v;
  });
};

const sortRows = (rows: Row[], sort?: string): Row[] => {
  if (!sort) return rows;
  const desc = sort.startsWith('-');
  const key = desc ? sort.slice(1) : sort;
  return [...rows].sort((a, b) => {
    const va = a[key];
    const vb = b[key];
    if (va === vb) return 0;
    return (va > vb ? 1 : -1) * (desc ? -1 : 1);
  });
};

export const browserBackend = {
  async list(entity: string, sort?: string, limit?: number): Promise<Row[]> {
    const rows = sortRows(read(entity), sort);
    return limit ? rows.slice(0, limit) : rows;
  },
  async filter(entity: string, query: Row, sort?: string, limit?: number): Promise<Row[]> {
    const rows = sortRows(read(entity).filter((r) => matches(r, query)), sort);
    return limit ? rows.slice(0, limit) : rows;
  },
  async get(entity: string, id: string): Promise<Row | null> {
    return read(entity).find((r) => r.id === id || r._id === id) || null;
  },
  async create(entity: string, data: Row): Promise<Row> {
    const rows = read(entity);
    const me = currentUserSync();
    const row: Row = {
      id: uid(),
      created_date: new Date().toISOString(),
      updated_date: new Date().toISOString(),
      created_by: me?.email || 'guest@local',
      ...data,
    };
    (row as any)._id = (row as any)._id || row.id;
    rows.push(row);
    write(entity, rows);
    return row;
  },
  async update(entity: string, id: string, patch: Row): Promise<Row | null> {
    const rows = read(entity);
    const idx = rows.findIndex((r) => r.id === id || r._id === id);
    if (idx < 0) return null;
    rows[idx] = { ...rows[idx], ...patch, updated_date: new Date().toISOString() };
    write(entity, rows);
    return rows[idx];
  },
  async delete(entity: string, id: string): Promise<boolean> {
    const rows = read(entity);
    const next = rows.filter((r) => r.id !== id && r._id !== id);
    write(entity, next);
    return next.length !== rows.length;
  },
  async bulkCreate(entity: string, items: Row[]): Promise<Row[]> {
    const out: Row[] = [];
    for (const it of items) out.push(await this.create(entity, it));
    return out;
  },
};

// --- Auth (browser) ---
const USER_KEY = STORAGE_PREFIX + '__current_user';

export const currentUserSync = (): Row | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

export const browserAuth = {
  async me(): Promise<Row> {
    const u = currentUserSync();
    if (!u) {
      const err: any = new Error('Not authenticated');
      err.status = 401;
      throw err;
    }
    return u;
  },
  async login(user: Row) {
    const full = {
      id: user.id || uid(),
      email: user.email,
      full_name: user.full_name || user.email,
      role: user.role || 'user',
      ...user,
    };
    window.localStorage.setItem(USER_KEY, JSON.stringify(full));
    return full;
  },
  async register(user: Row) {
    return this.login(user);
  },
  async logout(_redirect?: string) {
    window.localStorage.removeItem(USER_KEY);
  },
  redirectToLogin(returnUrl?: string) {
    const target = returnUrl || window.location.href;
    window.location.href = `/login?redirect=${encodeURIComponent(target)}`;
  },
};