import type { Swatch } from '@/lib/showcase';

const MAX_SWATCHES = 6;

export function Swatches({ palette }: { palette: readonly Swatch[] }) {
  return (
    <span className="flex shrink-0 -space-x-1 pt-1">
      {palette.slice(0, MAX_SWATCHES).map((swatch) => (
        <span
          key={swatch.hex}
          title={`${swatch.role} ${swatch.hex}`}
          className="size-4 rounded-full ring-2 ring-white"
          style={{ background: swatch.hex }}
        />
      ))}
    </span>
  );
}
