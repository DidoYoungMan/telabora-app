/**
 * Base44 SDK compatible — backend switch.
 *
 * BACKEND_TO_USE controls where data persistence goes:
 *   - 'BROWSER' (default): localStorage, schema mirror Base44 entities
 *   - 'AXIOS'           : delegates to a real HTTP backend (REST endpoints)
 *
 * Override at runtime via:
 *   window.localStorage.setItem('BASE44_BACKEND', 'AXIOS')
 * Or via env: VITE_BASE44_BACKEND=AXIOS
 */

export type BackendKind = 'BROWSER' | 'AXIOS';

const fromStorage = typeof window !== 'undefined' ? window.localStorage.getItem('BASE44_BACKEND') : null;
const fromEnv = (import.meta as any).env?.VITE_BASE44_BACKEND as string | undefined;
const backendUrlEnv = (import.meta as any).env?.VITE_BACKEND_URL as string | undefined;

// Si une URL backend est explicitement fournie, on bascule en AXIOS par défaut.
// export const BACKEND_TO_USE: BackendKind =
//   (fromStorage as BackendKind) ||
//   (fromEnv as BackendKind) ||
//   (backendUrlEnv ? 'AXIOS' : 'BROWSER');
export const BACKEND_TO_USE: BackendKind ='AXIOS';

// export const AXIOS_BASE_URL: string =
//   backendUrlEnv || '/api';
// export const AXIOS_BASE_URL: string =
//   backendUrlEnv || 'https://api.telabora.com/api';

  export const AXIOS_BASE_URL: string =
  backendUrlEnv || 'http://localhost:5100/api';

/**
 * Identifiant de l'app côté backend Base44.
 * Chaque sous-app (webos, batidevis, ubuhinga, telabora) peut avoir son propre appId.
 * Par défaut on prend `VITE_BASE44_APP_ID`. Override runtime: localStorage `BASE44_APP_ID`.
 */
export const getAppId = (): string => {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem('BASE44_APP_ID');
    if (stored) return stored;
  }
  return (import.meta as any).env?.VITE_BASE44_APP_ID || 'webos';
};

export const TOKEN_KEY = 'base44_access_token';

export const STORAGE_PREFIX = 'base44_db_';

/** Identifiant du projet courant (scope les requêtes entités). */
export const PROJECT_KEY = 'base44_project_id';

export const getProjectId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(PROJECT_KEY);
};

export const setProjectId = (id: string | null) => {
  if (typeof window === 'undefined') return;
  if (id) window.localStorage.setItem(PROJECT_KEY, id);
  else window.localStorage.removeItem(PROJECT_KEY);
};

export const setAppId = (id: string) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('BASE44_APP_ID', id);
};