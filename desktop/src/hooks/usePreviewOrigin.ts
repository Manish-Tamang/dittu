import { useEffect, useState } from 'react';
import { errorMessage, ipc } from '@/lib/ipc';

export function usePreviewOrigin(outDir: string): { origin: string | null; error: string | null } {
  const [origin, setOrigin] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    ipc.previewOrigin(outDir).then(
      (value) => active && setOrigin(value),
      (cause: unknown) => active && setError(errorMessage(cause)),
    );
    return () => {
      active = false;
    };
  }, [outDir]);

  return { origin, error };
}
