import { useCallback, useEffect, useState } from 'react';
import { errorMessage, events, ipc } from '@/lib/ipc';
import type { CloneEntry } from '@/lib/types';

interface CloneState {
  clone: CloneEntry | null;
  error: string | null;
  reload: () => Promise<void>;
}

export function useClone(outDir: string): CloneState {
  const [clone, setClone] = useState<CloneEntry | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setClone(await ipc.readClone(outDir));
      setError(null);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }, [outDir]);

  useEffect(() => {
    void reload();
    const subscription = events.onFinished((event) => {
      if (event.status === 'succeeded' && event.outDir === outDir) void reload();
    });
    return () => void subscription.then((unlisten) => unlisten());
  }, [outDir, reload]);

  return { clone, error, reload };
}
