import { revealItemInDir } from '@tauri-apps/plugin-opener';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { ScoreBadge } from '@/components/ui/ScoreBadge';
import { TARGET_LABELS } from '@/lib/format';
import type { CloneEntry, Shot, Target } from '@/lib/types';

const TARGETS: readonly Target[] = ['preview', 'next', 'astro'];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="font-display text-base font-semibold tracking-tight text-ink">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ScoreTable({ shots }: { shots: readonly Shot[] }) {
  const rows = [...new Set(shots.map((shot) => `${shot.route}|${shot.width}`))];
  const targets = TARGETS.filter((target) => shots.some((shot) => shot.target === target));
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-wash text-xs text-muted">
          <tr>
            <th className="px-4 py-2.5 font-medium">Page</th>
            <th className="px-4 py-2.5 font-medium">Width</th>
            {targets.map((target) => (
              <th key={target} className="px-4 py-2.5 font-medium">
                {TARGET_LABELS[target]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => {
            const [route = '/', width = '0'] = row.split('|');
            return (
              <tr key={row}>
                <td className="px-4 py-2.5 font-mono text-xs text-ink">{route}</td>
                <td className="px-4 py-2.5 text-muted">{width}px</td>
                {targets.map((target) => {
                  const shot = shots.find((s) => s.route === route && s.width === Number(width) && s.target === target);
                  return (
                    <td key={target} className="px-4 py-2.5">
                      {shot ? <ScoreBadge score={shot.score} /> : <span className="text-neutral-300">—</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function OutputRow({ label, path }: { label: string; path: string | null }) {
  if (!path) return null;
  return (
    <li className="flex items-center justify-between gap-4 py-2.5">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block truncate font-mono text-xs text-muted">{path}</span>
      </span>
      <Button size="sm" variant="soft" onClick={() => void revealItemInDir(path)}>
        <Icon name="folder" className="size-3.5" />
        Show
      </Button>
    </li>
  );
}

export function ReportPanel({ clone }: { clone: CloneEntry }) {
  const warnings = Object.entries(clone.warnings).flatMap(([route, list]) => list.map((text) => ({ route, text })));
  return (
    <div className="space-y-8">
      <Section title="Scores">
        {clone.shots.length > 0 ? <ScoreTable shots={clone.shots} /> : <p className="text-sm text-muted">Not scored yet.</p>}
      </Section>
      <Section title="Output">
        <ul className="divide-y divide-line rounded-xl px-4 ring-1 ring-line">
          <OutputRow label="Static preview" path={clone.outputs.preview} />
          <OutputRow label="Next.js project" path={clone.outputs.next} />
          <OutputRow label="Astro project" path={clone.outputs.astro} />
        </ul>
      </Section>
      {(warnings.length > 0 || clone.errors.length > 0 || clone.failedAssets > 0) && (
        <Section title="Notes">
          <ul className="space-y-2 text-sm">
            {clone.errors.map((error) => (
              <li key={error} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
                {error}
              </li>
            ))}
            {warnings.map((warning) => (
              <li key={`${warning.route}-${warning.text}`} className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">
                <span className="font-mono text-xs">{warning.route}</span> {warning.text}
              </li>
            ))}
            {clone.failedAssets > 0 && (
              <li className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">{clone.failedAssets} assets could not be downloaded.</li>
            )}
          </ul>
        </Section>
      )}
    </div>
  );
}
