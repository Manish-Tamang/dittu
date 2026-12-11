import { Segmented } from '@/components/ui/Segmented';
import { TARGET_LABELS } from '@/lib/format';
import type { Shot, Target } from '@/lib/types';

export interface ShotSelection {
  route: string;
  width: number;
  target: Target;
}

interface ShotPickerProps {
  shots: readonly Shot[];
  selection: ShotSelection;
  onChange: (selection: ShotSelection) => void;
}

const unique = <T,>(values: readonly T[]) => [...new Set(values)];

export function findShot(shots: readonly Shot[], selection: ShotSelection): Shot | undefined {
  return shots.find(
    (shot) => shot.route === selection.route && shot.width === selection.width && shot.target === selection.target,
  );
}

export function defaultSelection(shots: readonly Shot[]): ShotSelection | null {
  const first = shots.find((shot) => shot.target === 'preview') ?? shots[0];
  return first ? { route: first.route, width: first.width, target: first.target } : null;
}

export function ShotPicker({ shots, selection, onChange }: ShotPickerProps) {
  const routes = unique(shots.map((shot) => shot.route));
  const widths = unique(shots.filter((shot) => shot.route === selection.route).map((shot) => shot.width)).sort((a, b) => b - a);
  const targets = unique(shots.filter((shot) => shot.route === selection.route).map((shot) => shot.target));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {routes.length > 1 && (
        <select
          aria-label="Page"
          value={selection.route}
          onChange={(event) => onChange({ ...selection, route: event.target.value })}
          className="h-8 rounded-lg bg-white px-2.5 text-[0.8125rem] text-ink outline-none ring-1 ring-line"
        >
          {routes.map((route) => (
            <option key={route} value={route}>
              {route}
            </option>
          ))}
        </select>
      )}
      <Segmented
        label="Viewport width"
        options={widths.map((width) => ({ value: width, label: `${width}px` }))}
        value={selection.width}
        onChange={(width) => onChange({ ...selection, width })}
      />
      {targets.length > 1 && (
        <Segmented
          label="Target"
          options={targets.map((target) => ({ value: target, label: TARGET_LABELS[target] }))}
          value={selection.target}
          onChange={(target) => onChange({ ...selection, target })}
        />
      )}
    </div>
  );
}
