import { type Clone, type Font, type TypeStyle, fontName, uniqueFonts } from '@/lib/showcase';
import { DetailSection } from './DetailSection';

const MAX_SAMPLE_SIZE = 64;

function FontCard({ font }: { font: Font }) {
  return (
    <div className="rounded-2xl bg-wash p-6">
      <p className="text-6xl font-medium tracking-tight text-ink" style={{ fontFamily: font.stack }}>
        Aa
      </p>
      <p className="mt-6 font-medium text-ink">{fontName(font.family)}</p>
      <p className="mt-1 text-sm text-muted">
        {font.share}% of text · weights {font.weights.join(', ')}
      </p>
    </div>
  );
}

function ScaleRow({ style }: { style: TypeStyle }) {
  return (
    <li className="grid gap-3 py-5 sm:grid-cols-[180px_1fr] sm:items-baseline">
      <span className="font-mono text-xs text-muted">
        {style.size}px · {style.weight} · lh {style.lineHeight}
        <span className="block text-neutral-400">
          {fontName(style.family)} · &lt;{style.tag}&gt;
        </span>
      </span>
      <span
        className="block truncate text-ink"
        style={{
          fontSize: Math.min(style.size, MAX_SAMPLE_SIZE),
          fontWeight: style.weight,
          lineHeight: 1.15,
          letterSpacing: style.letterSpacing,
        }}
      >
        {style.sample}
      </span>
    </li>
  );
}

export function Typography({ clone }: { clone: Clone }) {
  return (
    <DetailSection title="Typography">
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {uniqueFonts(clone).map((font) => (
          <FontCard key={font.family} font={font} />
        ))}
      </div>
      <h3 className="mt-14 text-[0.9375rem] font-medium text-ink">Type scale</h3>
      <ul className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
        {clone.system.scale.map((style) => (
          <ScaleRow key={`${style.size}-${style.weight}`} style={style} />
        ))}
      </ul>
      <p className="mt-4 text-xs text-neutral-400">
        Samples are set in this site&apos;s own fonts where your browser has them, otherwise in Geist. Sizes above{' '}
        {MAX_SAMPLE_SIZE}px are shown at {MAX_SAMPLE_SIZE}px.
      </p>
    </DetailSection>
  );
}
