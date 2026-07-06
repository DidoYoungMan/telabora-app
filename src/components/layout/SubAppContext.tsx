import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
// import { setAppId, getProjectId, setProjectId } from '@/api/base44/config';

import { setAppId,getProjectId, setProjectId  } from '@/api/base44/config';
export type SaveHandler = () => Promise<{ id?: string; nom?: string } | void> | { id?: string; nom?: string } | void;

interface SubAppCtx {
  appId: string;
  appName: string;
  newProjectPath: string;
  saving: boolean;
  registerSaveHandler: (fn: SaveHandler | null) => void;
  triggerSave: () => Promise<void>;
  currentProjectId: string | null;
  setCurrentProjectId: (id: string | null) => void;
}

const Ctx = createContext<SubAppCtx | null>(null);

export const useSubApp = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSubApp must be used inside SubAppProvider');
  return c;
};

/** Use outside provider safely (returns null on /home etc.). */
export const useSubAppOptional = () => useContext(Ctx);

export function SubAppProvider({
  appId,
  appName,
  newProjectPath,
  children,
}: {
  appId: string;
  appName: string;
  newProjectPath: string;
  children: ReactNode;
}) {
  const handlerRef = useRef<SaveHandler | null>(null);

  
  const [saving, setSaving] = useState(false);
  const [currentProjectId, setCurrent] = useState<string | null>(getProjectId());

  // Scope all base44 requests to this app while mounted
  useEffect(() => {
    const previous = typeof window !== 'undefined' ? window.localStorage.getItem('BASE44_APP_ID') : null;
    setAppId(appId);
    return () => {
      // restore default app on unmount
      setAppId(previous || 'webos');
    };
  }, [appId]);

  const setCurrentProjectId = useCallback((id: string | null) => {
    setProjectId(id);
    setCurrent(id);
  }, []);

  const registerSaveHandler = useCallback((fn: SaveHandler | null) => {
    handlerRef.current = fn;
  }, []);

  const triggerSave = useCallback(async () => {
    if (!handlerRef.current) {
      const { toast } = await import('sonner');
      toast.message('Aucune donnée à enregistrer sur cette page.');
      return;
    }
    setSaving(true);
    try {
      const res = await handlerRef.current();
      const { toast } = await import('sonner');
      toast.success('Projet enregistré');
      if (res && typeof res === 'object' && 'id' in res && res.id) {
        setCurrentProjectId(res.id as string);
      }
    } catch (e: any) {
      const { toast } = await import('sonner');
      toast.error(e?.message || 'Échec de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  }, [setCurrentProjectId]);


  console.log("WEIORTUENTMNCBSJAV---handlerRef",handlerRef)
  console.log("WEIORTUENTMNCBSJAV---saving",saving)
  console.log("WEIORTUENTMNCBSJAV---currentProjectId",currentProjectId)
  console.log("WEIORTUENTMNCBSJAV---appId",appId)


  return (
    <Ctx.Provider value={{ appId, appName, newProjectPath, saving, registerSaveHandler, triggerSave, currentProjectId, setCurrentProjectId }}>
      {children}
    </Ctx.Provider>
  );
}

/** Hook utilitaire — enregistre un handler sur le bouton "Enregistrer". */
export function useRegisterSave(handler: SaveHandler | null, deps: any[] = []) {
  const ctx = useSubAppOptional();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ctx) return;
    ctx.registerSaveHandler(handler);
    return () => ctx.registerSaveHandler(null);
  }, deps);
}