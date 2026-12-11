import type { ReactNode } from 'react';
import { CopyButton } from '@/components/ui/CopyButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useCopy } from '@/hooks/useCopy';
import { useDesignSystem } from '@/hooks/useDesignSystem';
import { fontName, isLight, tokensCss } from '@/lib/tokens';
import type { Counted, DesignSystem, FontUsage, Swatch, TypeStyle } from '@/lib/types';

const MAX_SAMPLE_SIZE = 56;

function Block({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-base font-semibold tracking-tight text-ink">{title}</h3>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function SwatchButton({ swatch }: { swatch: Swatch }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => void copy(swatch.hex)}
      aria-label={`Copy ${swatch.role} ${swatch.hex}`}
      className="overflow-hidden rounded-xl text-left ring-1 ring-black/[0.06] transition-shadow hover:shadow-md"
    >
      <span
        className="flex h-20 items-end p-2.5 font-mono text-[0.6875rem]"
        style={{ background: swatch.hex, color: isLight(swatch.hex) ? '#0a0a0a99' : '#ffffffcc' }}
      >
        {copied ? 'Copied' : `${swatch.share}%`}
      </span>
      <span className="block bg-white px-2.5 py-2">
        <span className="block text-xs font-medium text-ink">{swatch.role}</span>
        <span className="block font-mono text-[0.6875rem] uppercase text-muted">{swatch.hex}</span>
      </span>
    </button>
  );
}

function FontCard({ font }: { font: FontUsage }) {
  return (
    <div className="rounded-xl bg-wash p-4">
      <p className="text-4xl font-medium text-ink" style={{ fontFamily: font.stack }}>
        Aa
      </p>
      <p className="mt-3 text-sm font-medium text-ink">{fontName(font.family)}</p>
      <p className="text-xs text-muted">
        {font.share}% of text · {font.weights.join(', ')}
      </p>
    </div>
  );
}

function ScaleRow({ style }: { style: TypeStyle }) {
  return (
    <li className="grid gap-2 py-3 sm:grid-cols-[150px_1fr] sm:items-baseline">
      <span className="font-mono text-[0.6875rem] text-muted">
        {style.size}px · {style.weight} · lh {style.lineHeight}
        <span className="block text-neutral-400">{fontName(style.family)}</span>
      </span>
      <span
        className="block truncate text-ink"
        style={{
          fontFamily: style.family,
          fontSize: Math.min(style.size, MAX_SAMPLE_SIZE),
          fontWeight: style.weight,
          letterSpacing: style.letterSpacing,
          lineHeight: 1.15,
        }}
      >
        {style.sample}
      </span>
    </li>
  );
}

function Shapes({ radii, shadows }: { radii: readonly Counted[]; shadows: readonly Counted[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="grid grid-cols-3 gap-3">
        {radii.map((radius) => (
          <div key={radius.value}>
            <div
              className="aspect-square border-2 border-ink/80 bg-sky-50"
              style={{ borderRadius: radius.value === 'full' ? 9999 : radius.value }}
            />
            <p className="mt-1.5 font-mono text-[0.6875rem] text-ink">{radius.value}</p>
            <p className="text-[0.6875rem] text-muted">{radius.count} uses</p>
          </div>
        ))}
        {radii.length === 0 && <p className="col-span-3 text-sm text-muted">No rounded corners.</p>}
      </div>
      <div className="space-y-3 rounded-xl bg-wash p-4">
        {shadows.map((shadow) => (
          <div key={shadow.value} className="rounded-xl bg-white p-3" style={{ boxShadow: shadow.value }}>
            <p className="break-all font-mono text-[0.6875rem] text-muted">{shadow.value}</p>
          </div>
        ))}
        {shadows.length === 0 && <p className="text-sm text-muted">No box shadows.</p>}
      </div>
    </div>
  );
}

function SystemView({ system }: { system: DesignSystem }) {
  const tokens = tokensCss(system);
  return (
    <div className="space-y-8">
      <Block title="Colours" aside={<span className="text-xs text-muted">Click to copy</span>}>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-5 xl:grid-cols-6">
          {system.palette.map((swatch) => (
            <SwatchButton key={swatch.hex} swatch={swatch} />
          ))}
        </div>
      </Block>
      <Block title="Typography">
        <div className="grid gap-3 md:grid-cols-3">
          {system.fonts.map((font) => (
            <FontCard key={font.family} font={font} />
          ))}
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {system.scale.map((style) => (
            <ScaleRow key={`${style.size}-${style.weight}`} style={style} />
          ))}
        </ul>
      </Block>
      <Block title="Radii and shadows">
        <Shapes radii={system.radii} shadows={system.shadows} />
      </Block>
      <Block title="Tokens" aside={<CopyButton text={tokens} label="Copy CSS" />}>
        <pre className="max-h-96 overflow-auto rounded-xl bg-neutral-950 p-4 font-mono text-xs/5 text-neutral-300">{tokens}</pre>
      </Block>
    </div>
  );
}

export function DesignSystemPanel({ origin, route }: { origin: string; route: string }) {
  const state = useDesignSystem(origin, route);
  if (state.status === 'loading') {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-wash px-5 py-8 text-sm text-muted">
        <Spinner className="text-brand" />
        Measuring colours, type and shapes from the rendered clone…
      </div>
    );
  }
  if (state.status === 'error') {
    return <EmptyState icon="palette" title="Could not read the design system" description={state.message} />;
  }
  return <SystemView system={state.system} />;
}
