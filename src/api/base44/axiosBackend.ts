import { AXIOS_BASE_URL, TOKEN_KEY, getAppId, getProjectId } from './config';

type Row = Record<string, any>;

const token = (): string | null =>
  typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_KEY) : null;

export const setAuthToken = (t: string | null) => {
  if (typeof window === 'undefined') return;
  if (t) window.localStorage.setItem(TOKEN_KEY, t);
  else window.localStorage.removeItem(TOKEN_KEY);
};

async function http<T = any>(method: string, path: string, body?: any): Promise<T> {
  const res = await fetch(AXIOS_BASE_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-App-Id': getAppId(),
      ...(getProjectId() ? { 'X-Project-Id': getProjectId() as string } : {}),
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err: any = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    try { err.data = await res.json(); } catch {}
    throw err;
  }
  if (res.status === 204) return undefined as any;
  return res.json();
}

const entityBase = (entity: string) =>
  `/apps/${encodeURIComponent(getAppId())}/entities/${encodeURIComponent(entity)}`;

const qs = (obj: Row) =>
  Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');

const normalize = <T extends Row>(row: T): T => ({ ...row, _id: (row as any)._id || (row as any).id }) as T;
const normalizeMany = (rows: Row[]) => (rows || []).map(normalize);

export const axiosBackend = {
  async list(entity: string, sort?: string, limit?: number) {
    const q = qs({ sort, limit });
    const rows = await http<Row[]>('GET', `${entityBase(entity)}${q ? `?${q}` : ''}`);
    return normalizeMany(rows);
  },
  async filter(entity: string, query: Row, sort?: string, limit?: number) {
    const rows = await http<Row[]>('POST', `${entityBase(entity)}/filter`, { filter: query, sort, limit });
    return normalizeMany(rows);
  },
  async get(entity: string, id: string) {
    const row = await http<Row | null>('GET', `${entityBase(entity)}/${encodeURIComponent(id)}`);
    return row ? normalize(row) : null;
  },
  async create(entity: string, data: Row) {
    const { _id, id, ...payload } = data;
    return normalize(await http<Row>('POST', entityBase(entity), payload));
  },
  async update(entity: string, id: string, patch: Row) {
    const { _id, id: _i, ...payload } = patch;
    return normalize(await http<Row>('PATCH', `${entityBase(entity)}/${encodeURIComponent(id)}`, payload));
  },
  async delete(entity: string, id: string) {
    await http('DELETE', `${entityBase(entity)}/${encodeURIComponent(id)}`);
    return true;
  },
  async bulkCreate(entity: string, items: Row[]) {
    const out: Row[] = [];
    for (const it of items) out.push(await this.create(entity, it));
    return out;
  },
};

export const axiosAuth = {
  async me() {
    const { user } = await http<{ user: Row }>('GET', '/auth/me');
    return user;
  },
  async login(creds: { email: string; password: string }) {
    const { token: t, user } = await http<{ token: string; user: Row }>('POST', '/auth/login', creds);
    setAuthToken(t);
    return user;
  },
  async register(payload: { email: string; password: string; full_name?: string }) {
    const { token: t, user } = await http<{ token: string; user: Row }>('POST', '/auth/register', payload);
    setAuthToken(t);
    return user;
  },
  async logout(redirect?: string) {
    try { await http('POST', '/auth/logout'); } catch {}
    setAuthToken(null);
    if (redirect && typeof window !== 'undefined') window.location.href = redirect;
  },
  redirectToLogin(returnUrl?: string) {
    if (typeof window === 'undefined') return;
    window.location.href = `/login?redirect=${encodeURIComponent(returnUrl || window.location.href)}`;
  },
};
