import type { DesignSystem } from './types';

const GENERIC_FONTS: Readonly<Record<string, string>> = {
  'ui-sans-serif': 'System sans',
  'ui-monospace': 'System mono',
  'ui-serif': 'System serif',
  'system-ui': 'System sans',
};

export function fontName(family: string): string {
  return GENERIC_FONTS[family] ?? family.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
}

export function isLight(hex: string): boolean {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
}

const toSlug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const fontToken = (index: number) => (index === 0 ? 'sans' : index === 1 ? 'alt' : `alt-${index}`);

export function tokensCss(system: DesignSystem): string {
  const seen = new Map<string, number>();
  const colors = system.palette.map((swatch) => {
    const base = toSlug(swatch.role);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return `  --color-${count > 1 ? `${base}-${count}` : base}: ${swatch.hex};`;
  });
  const lines = [
    ...colors,
    ...system.fonts.map((font, i) => `  --font-${fontToken(i)}: ${font.stack};`),
    ...system.scale.map((style, i) => `  --text-${i + 1}: ${style.size}px;`),
    ...system.radii
      .filter((radius) => radius.value !== 'full')
      .map((radius, i) => `  --radius-${i + 1}: ${radius.value};`),
    ...system.shadows.map((shadow, i) => `  --shadow-${i + 1}: ${shadow.value};`),
  ];
  return `:root {\n${lines.join('\n')}\n}`;
}

export function isDesignSystem(value: unknown): value is DesignSystem {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return ['palette', 'fonts', 'scale', 'radii', 'shadows'].every((key) => Array.isArray(candidate[key]));
}
