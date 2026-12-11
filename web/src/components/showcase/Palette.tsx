import type { Swatch } from '@/lib/showcase';
import { DetailSection } from './DetailSection';
import { SwatchCard } from './SwatchCard';

export function Palette({ palette }: { palette: readonly Swatch[] }) {
  return (
    <DetailSection title="Colours" aside={<p className="text-sm text-muted">Click a swatch to copy</p>}>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {palette.map((swatch) => (
          <SwatchCard key={swatch.hex} swatch={swatch} />
        ))}
      </div>
    </DetailSection>
  );
}
