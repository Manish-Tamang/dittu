import { type ReactNode, createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import { errorMessage, ipc } from '@/lib/ipc';
import type { CloneEntry } from '@/lib/types';

interface Library {
  clones: CloneEntry[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  importFolder: (outDir: string) => Promise<CloneEntry>;
  remove: (outDir: string) => Promise<void>;
}

const LibraryContext = createContext<Library | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [clones, setClones] = useState<CloneEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setClones(await ipc.listClones());
      setError(null);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  const importFolder = useCallback(
    async (outDir: string) => {
      const entry = await ipc.importClone(outDir);
      await refresh();
      return entry;
    },
    [refresh],
  );

  const remove = useCallback(
    async (outDir: string) => {
      await ipc.removeClone(outDir);
      await refresh();
    },
    [refresh],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<Library>(
    () => ({ clones, loading, error, refresh, importFolder, remove }),
    [clones, loading, error, refresh, importFolder, remove],
  );
  return <LibraryContext value={value}>{children}</LibraryContext>;
}

export function useLibrary(): Library {
  const context = use(LibraryContext);
  if (!context) throw new Error('useLibrary must be used inside LibraryProvider');
  return context;
}
