import { useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScoreBadge } from '@/components/ui/ScoreBadge';
import { Segmented } from '@/components/ui/Segmented';
import { fileUrl } from '@/lib/ipc';
import type { Shot } from '@/lib/types';
import { DiffView } from './DiffView';
import { type ShotSelection, ShotPicker, defaultSelection, findShot } from './ShotPicker';
import { SideBySide } from './SideBySide';
import { SwipeCompare } from './SwipeCompare';

type Mode = 'swipe' | 'side' | 'diff';

const MODES = [
  { value: 'swipe', label: 'Swipe' },
  { value: 'side', label: 'Side by side' },
  { value: 'diff', label: 'Diff' },
] as const;

function ShotView({ shot, mode }: { shot: Shot; mode: Mode }) {
  const before = fileUrl(shot.reference);
  const after = fileUrl(shot.capture);
  const diff = fileUrl(shot.diff);

  if (mode === 'diff') {
    return diff ? <DiffView diff={diff} width={shot.width} bands={shot.worstBands} /> : <Missing what="diff image" />;
  }
  if (!before || !after) return <Missing what="screenshots" />;
  return mode === 'swipe' ? <SwipeCompare before={before} after={after} width={shot.width} /> : <SideBySide before={before} after={after} />;
}

function Missing({ what }: { what: string }) {
  return <EmptyState icon="eye" title={`No ${what} for this view`} description="Re-score the clone to capture it again." />;
}

export function ComparePanel({ shots }: { shots: readonly Shot[] }) {
  const [selection, setSelection] = useState<ShotSelection | null>(() => defaultSelection(shots));
  const [mode, setMode] = useState<Mode>('swipe');
  const shot = selection ? findShot(shots, selection) : undefined;

  if (!selection) {
    return <EmptyState icon="eye" title="Not scored yet" description="This clone has no report. Score it to compare against the original." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ShotPicker shots={shots} selection={selection} onChange={setSelection} />
        <div className="flex items-center gap-3">
          {shot && <ScoreBadge score={shot.score} />}
          <Segmented label="Compare mode" options={MODES} value={mode} onChange={setMode} />
        </div>
      </div>
      {shot ? <ShotView shot={shot} mode={mode} /> : <Missing what="score" />}
    </div>
  );
}
