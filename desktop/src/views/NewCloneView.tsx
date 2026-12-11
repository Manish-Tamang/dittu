import { useState } from 'react';
import { CloneForm } from '@/components/clone/CloneForm';
import { JobPanel } from '@/components/clone/JobPanel';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { errorMessage } from '@/lib/ipc';
import type { CloneOptions } from '@/lib/types';
import { useJobs } from '@/state/jobs';
import { useNavigation } from '@/state/navigation';

export function NewCloneView({ jobId }: { jobId?: string }) {
  const { get, startClone } = useJobs();
  const { navigate } = useNavigation();
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const job = jobId ? get(jobId) : undefined;

  const submit = async (options: CloneOptions) => {
    setStarting(true);
    setError(null);
    try {
      navigate({ name: 'new', jobId: await startClone(options) });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="grid h-full min-h-0 grid-cols-1 gap-8 p-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 overflow-y-auto">
        <PageHeader
          title="New clone"
          description="Copies the rendered page into an editable project, then scores it against the original."
        />
        <div className="mt-8">
          <CloneForm disabled={starting} onSubmit={(options) => void submit(options)} />
        </div>
        {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      </div>
      <div className="min-h-[420px] min-w-0">
        {job ? (
          <JobPanel job={job} />
        ) : (
          <EmptyState
            icon="eye"
            title="Live progress shows here"
            description="Capture, export and scoring stream in as dittu works. You can start more clones while one runs."
          />
        )}
      </div>
    </div>
  );
}
