import { BACKEND_TO_USE } from './config';
import { browserBackend, browserAuth } from './browserBackend';
import { axiosBackend, axiosAuth } from './axiosBackend';

type Row = Record<string, any>;

interface Backend {
  list: (entity: string, sort?: string, limit?: number) => Promise<Row[]>;
  filter: (entity: string, query: Row, sort?: string, limit?: number) => Promise<Row[]>;
  get: (entity: string, id: string) => Promise<Row | null>;
  create: (entity: string, data: Row) => Promise<Row>;
  update: (entity: string, id: string, patch: Row) => Promise<Row | null>;
  delete: (entity: string, id: string) => Promise<boolean>;
  bulkCreate: (entity: string, items: Row[]) => Promise<Row[]>;
}

const backend: Backend = BACKEND_TO_USE === 'AXIOS' ? axiosBackend : browserBackend;
const auth = BACKEND_TO_USE === 'AXIOS' ? axiosAuth : browserAuth;

/** Entity proxy that mimics base44.entities.<Name>.method(...) */
function entityProxy(name: string) {
  return {
    list: (sort?: string, limit?: number) => backend.list(name, sort, limit),
    filter: (query: Row, sort?: string, limit?: number) => backend.filter(name, query, sort, limit),
    get: (id: string) => backend.get(name, id),
    create: (data: Row) => backend.create(name, data),
    update: (id: string, patch: Row) => backend.update(name, id, patch),
    delete: (id: string) => backend.delete(name, id),
    bulkCreate: (items: Row[]) => backend.bulkCreate(name, items),
  };
}

const entitiesCache: Record<string, ReturnType<typeof entityProxy>> = {};

async function uploadFile({ file }: { file: File }): Promise<{ file_url: string }> {
  if (BACKEND_TO_USE === 'AXIOS') {
    // ── AXIOS: real multipart POST to your Express server ──────────────────
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error(`Upload failed: ${await res.text()}`);
    return res.json();

  } else {
    // ── BROWSER: upload to imgbb (free, no account needed for basic use) ───
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('https://api.imgbb.com/1/upload?key=YOUR_IMGBB_API_KEY', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('imgbb upload failed');

      const data = await res.json();
      return { file_url: data.data.url };

    } catch (err) {
      console.warn('Image upload failed, using placeholder:', err);
      // Placeholder with the actual filename shown
      const encoded = encodeURIComponent(file.name);
      return { file_url: `https://placehold.co/600x400?text=${encoded}` };
    }
  }
}
export const base44 = {
  entities: new Proxy({} as Record<string, ReturnType<typeof entityProxy>>, {
    get(_t, prop: string) {
      if (!entitiesCache[prop]) entitiesCache[prop] = entityProxy(prop);
      return entitiesCache[prop];
    },
  }),
  auth,
integrations: {
    Core: {
      UploadFile: uploadFile,
    },
  },
};

export type Base44 = typeof base44;