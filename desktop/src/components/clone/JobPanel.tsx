import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import { type Job, useJobs } from '@/state/jobs';
import { useNavigation } from '@/state/navigation';
import { LogStream } from './LogStream';

const TICK_MS = 1000;

function useElapsed(job: Job): string {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (job.status !== 'running') return;
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [job.status]);
  const seconds = Math.max(0, Math.round(((job.finishedAt ?? now) - job.startedAt) / 1000));
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

const STATUS = {
  running: { label: 'Running', className: 'bg-sky-50 text-sky-700' },
  succeeded: { label: 'Done', className: 'bg-emerald-50 text-emerald-700' },
  failed: { label: 'Failed', className: 'bg-red-50 text-red-700' },
  cancelled: { label: 'Cancelled', className: 'bg-neutral-100 text-neutral-600' },
} as const;

export function JobPanel({ job }: { job: Job }) {
  const { cancel } = useJobs();
  const { navigate } = useNavigation();
  const elapsed = useElapsed(job);
  const status = STATUS[job.status];
  const currentStep = [...job.lines].reverse().find((line) => line.level === 'step')?.text;

  return (
    <section className="flex h-full min-h-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', status.className)}>
              {job.status === 'running' && <Spinner className="size-3" />}
              {status.label}
            </span>
            <span className="font-mono text-xs text-neutral-400">{elapsed}</span>
          </div>
          <p className="mt-1.5 truncate text-sm font-medium text-ink">{job.label}</p>
          {job.status === 'running' && currentStep && <p className="truncate text-xs text-muted">{currentStep}</p>}
        </div>
        {job.status === 'running' && (
          <Button variant="secondary" size="sm" onClick={() => void cancel(job.id)}>
            <Icon name="stop" className="size-3.5" />
            Cancel
          </Button>
        )}
        {job.status === 'succeeded' && job.outDir && (
          <Button variant="primary" size="sm" onClick={() => job.outDir && navigate({ name: 'clone', outDir: job.outDir })}>
            Open clone
            <Icon name="arrow" className="size-3.5" />
          </Button>
        )}
      </div>
      {job.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{job.error}</p>}
      <div className="min-h-0 flex-1">
        <LogStream lines={job.lines} waiting={job.status === 'running'} />
      </div>
    </section>
  );
}
