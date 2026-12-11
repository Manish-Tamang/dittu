import { ask } from '@tauri-apps/plugin-dialog';
import { type ReactNode, useState } from 'react';
import { CloneHeader } from '@/components/detail/CloneHeader';
import { ComparePanel } from '@/components/detail/ComparePanel';
import { DesignSystemPanel } from '@/components/detail/DesignSystemPanel';
import { LivePreview } from '@/components/detail/LivePreview';
import { ReportPanel } from '@/components/detail/ReportPanel';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { useClone } from '@/hooks/useClone';
import { usePreviewOrigin } from '@/hooks/usePreviewOrigin';
import { cn } from '@/lib/cn';
import type { CloneEntry } from '@/lib/types';
import { useLibrary } from '@/state/library';
import { useNavigation } from '@/state/navigation';

type Tab = 'compare' | 'live' | 'design' | 'report';

const TABS: readonly { id: Tab; label: string; icon: IconName }[] = [
  { id: 'compare', label: 'Compare', icon: 'eye' },
  { id: 'live', label: 'Live preview', icon: 'globe' },
  { id: 'design', label: 'Design system', icon: 'palette' },
  { id: 'report', label: 'Report', icon: 'file' },
];

function Tabs({ value, onChange }: { value: Tab; onChange: (tab: Tab) => void }) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-line">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === value}
          onClick={() => onChange(tab.id)}
          className={cn(
            '-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-[0.8125rem] font-medium transition-colors',
            tab.id === value ? 'border-ink text-ink' : 'border-transparent text-neutral-500 hover:text-ink',
          )}
        >
          <Icon name={tab.icon} className="size-3.5" />
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function PreviewTab({ clone, render }: { clone: CloneEntry; render: (origin: string) => ReactNode }) {
  const { origin, error } = usePreviewOrigin(clone.outDir);
  if (error) return <EmptyState icon="globe" title="Preview server failed" description={error} />;
  if (!origin) return <Spinner className="text-brand" />;
  return render(origin);
}

function TabContent({ tab, clone }: { tab: Tab; clone: CloneEntry }) {
  const firstRoute = clone.pages[0]?.route ?? '/';
  switch (tab) {
    case 'compare':
      return <ComparePanel key={clone.shots.length} shots={clone.shots} />;
    case 'live':
      return <PreviewTab clone={clone} render={(origin) => <LivePreview origin={origin} pages={clone.pages} />} />;
    case 'design':
      return <PreviewTab clone={clone} render={(origin) => <DesignSystemPanel origin={origin} route={firstRoute} />} />;
    case 'report':
      return <ReportPanel clone={clone} />;
  }
}

export function CloneView({ outDir }: { outDir: string }) {
  const { clone, error } = useClone(outDir);
  const { remove } = useLibrary();
  const { navigate } = useNavigation();
  const [tab, setTab] = useState<Tab>('compare');

  if (error) return <div className="p-8"><EmptyState icon="layers" title="Could not open this clone" description={error} /></div>;
  if (!clone) return <div className="p-8"><Spinner className="text-brand" /></div>;

  const removeClone = async () => {
    const confirmed = await ask(`Remove ${clone.host} from the library? The files stay on disk.`, { title: 'Remove clone', kind: 'warning' });
    if (!confirmed) return;
    await remove(clone.outDir);
    navigate({ name: 'library' });
  };

  return (
    <div className="space-y-6 p-8">
      <CloneHeader clone={clone} onRemove={() => void removeClone()} />
      <Tabs value={tab} onChange={setTab} />
      <TabContent tab={tab} clone={clone} />
    </div>
  );
}
