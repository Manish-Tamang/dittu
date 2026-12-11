import { openUrl, revealItemInDir } from '@tauri-apps/plugin-opener';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { ScoreBadge } from '@/components/ui/ScoreBadge';
import { Spinner } from '@/components/ui/Spinner';
import { formatDate } from '@/lib/format';
import type { CloneEntry, Target } from '@/lib/types';
import { useJobs } from '@/state/jobs';

interface VerifyAction {
  label: string;
  targets: Target[];
  needs?: keyof CloneEntry['outputs'];
}

const VERIFY_ACTIONS: readonly VerifyAction[] = [
  { label: 'Re-score preview', targets: ['preview'] },
  { label: 'Build + score Next.js', targets: ['next'], needs: 'next' },
  { label: 'Build + score Astro', targets: ['astro'], needs: 'astro' },
];

interface CloneHeaderProps {
  clone: CloneEntry;
  onRemove: () => void;
}

export function CloneHeader({ clone, onRemove }: CloneHeaderProps) {
  const { running, startVerify } = useJobs();
  const busy = running.find((job) => job.outDir === clone.outDir);
  const actions = VERIFY_ACTIONS.filter((action) => !action.needs || clone.outputs[action.needs]);

  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="truncate font-display text-2xl font-semibold tracking-[-0.02em] text-ink">{clone.host}</h1>
            <ScoreBadge score={clone.lowest} />
          </div>
          <p className="mt-1 truncate text-sm text-muted">
            {formatDate(clone.createdAt)} · {clone.pages.length} {clone.pages.length === 1 ? 'page' : 'pages'}
            {clone.styling && ` · ${clone.styling === 'tailwind' ? 'Tailwind' : 'original CSS'}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => void openUrl(clone.url)}>
            <Icon name="globe" className="size-3.5" />
            Original
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void revealItemInDir(clone.outDir)}>
            <Icon name="folder" className="size-3.5" />
            Folder
          </Button>
          <Button size="sm" variant="danger" onClick={onRemove}>
            <Icon name="trash" className="size-3.5" />
            Remove
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions.map((action) => (
          <Button
            key={action.label}
            size="sm"
            variant="soft"
            disabled={Boolean(busy)}
            onClick={() => void startVerify(clone.outDir, action.targets, `${clone.host}: ${action.label.toLowerCase()}`)}
          >
            <Icon name="refresh" className="size-3.5" />
            {action.label}
          </Button>
        ))}
        {busy && (
          <span className="inline-flex items-center gap-2 text-xs text-muted">
            <Spinner className="text-brand" />
            {busy.lines.at(-1)?.text ?? 'Starting…'}
          </span>
        )}
      </div>
    </header>
  );
}
