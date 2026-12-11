import { open } from '@tauri-apps/plugin-dialog';
import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { CloneCard } from '@/components/library/CloneCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { errorMessage } from '@/lib/ipc';
import { useLibrary } from '@/state/library';
import { useNavigation } from '@/state/navigation';

export function LibraryView() {
  const { clones, loading, error, importFolder } = useLibrary();
  const { navigate } = useNavigation();
  const [importError, setImportError] = useState<string | null>(null);

  const importClone = async () => {
    const folder = await open({ directory: true, title: 'Open a dittu clone folder' });
    if (typeof folder !== 'string') return;
    try {
      const entry = await importFolder(folder);
      setImportError(null);
      navigate({ name: 'clone', outDir: entry.outDir });
    } catch (cause) {
      setImportError(errorMessage(cause));
    }
  };

  const newClone = (
    <Button variant="primary" onClick={() => navigate({ name: 'new' })}>
      <Icon name="plus" />
      New clone
    </Button>
  );

  return (
    <div className="p-8">
      <PageHeader
        title="Library"
        description="Every site you cloned, with its lowest pixel-match score."
        actions={
          <>
            <Button variant="secondary" onClick={() => void importClone()}>
              <Icon name="folder" />
              Open folder
            </Button>
            {newClone}
          </>
        }
      />
      {(error ?? importError) && (
        <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error ?? importError}</p>
      )}
      <div className="mt-8">
        {!loading && clones.length === 0 ? (
          <EmptyState
            icon="layers"
            title="No clones yet"
            description="Paste a URL to copy its frontend into Next.js or Astro, or open a folder you cloned with the CLI."
            action={newClone}
          />
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {clones.map((clone) => (
              <CloneCard key={clone.outDir} clone={clone} onOpen={() => navigate({ name: 'clone', outDir: clone.outDir })} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
