import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ScoreBadge } from '@/components/ui/ScoreBadge';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import { useJobs } from '@/state/jobs';
import { useLibrary } from '@/state/library';
import { type View, useNavigation } from '@/state/navigation';
import { LogoMark } from './Logo';

const RECENT_COUNT = 8;

interface NavItemProps {
  icon: IconName;
  label: string;
  active: boolean;
  onClick: () => void;
  trailing?: ReactNode;
}

function NavItem({ icon, label, active, onClick, trailing }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[0.8125rem] transition-colors',
        active ? 'bg-white font-medium text-ink shadow-sm ring-1 ring-black/5' : 'text-neutral-600 hover:bg-black/[0.04] hover:text-ink',
      )}
    >
      <Icon name={icon} className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </button>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 mt-6 px-2.5 text-[0.6875rem] font-medium text-neutral-400">{children}</p>;
}

function isView(view: View, name: View['name']): boolean {
  return view.name === name;
}

export function Sidebar() {
  const { view, navigate } = useNavigation();
  const { clones } = useLibrary();
  const { running } = useJobs();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-wash px-3 py-4">
      <div className="flex items-center gap-2 px-2.5 text-ink">
        <LogoMark />
        <span className="font-display text-lg font-bold tracking-tight">dittu</span>
      </div>

      <nav className="mt-6 space-y-0.5">
        <NavItem icon="plus" label="New clone" active={isView(view, 'new')} onClick={() => navigate({ name: 'new' })} />
        <NavItem
          icon="grid"
          label="Library"
          active={isView(view, 'library')}
          onClick={() => navigate({ name: 'library' })}
          trailing={<span className="text-xs text-neutral-400">{clones.length}</span>}
        />
      </nav>

      {running.length > 0 && (
        <>
          <SectionLabel>Running</SectionLabel>
          <div className="space-y-0.5">
            {running.map((job) => (
              <NavItem
                key={job.id}
                icon={job.kind === 'clone' ? 'globe' : 'refresh'}
                label={job.label}
                active={view.name === 'new' && view.jobId === job.id}
                onClick={() =>
                  job.kind === 'clone' || !job.outDir
                    ? navigate({ name: 'new', jobId: job.id })
                    : navigate({ name: 'clone', outDir: job.outDir })
                }
                trailing={<Spinner className="text-brand" />}
              />
            ))}
          </div>
        </>
      )}

      <SectionLabel>Recent</SectionLabel>
      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
        {clones.slice(0, RECENT_COUNT).map((clone) => (
          <NavItem
            key={clone.outDir}
            icon="layers"
            label={clone.host}
            active={view.name === 'clone' && view.outDir === clone.outDir}
            onClick={() => navigate({ name: 'clone', outDir: clone.outDir })}
            trailing={<ScoreBadge score={clone.lowest} className="px-1.5 text-[0.625rem]" />}
          />
        ))}
        {clones.length === 0 && <p className="px-2.5 text-xs text-neutral-400">No clones yet</p>}
      </div>

      <div className="border-t border-line pt-3">
        <NavItem icon="settings" label="Settings" active={isView(view, 'settings')} onClick={() => navigate({ name: 'settings' })} />
      </div>
    </aside>
  );
}
