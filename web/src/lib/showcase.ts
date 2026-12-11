import { z } from 'zod';
import data from '@/content/showcase.json';

const swatchSchema = z.object({ hex: z.string(), role: z.string(), share: z.number() });
const fontSchema = z.object({ family: z.string(), stack: z.string(), share: z.number(), weights: z.array(z.number()) });
const typeStyleSchema = z.object({
  size: z.number(),
  weight: z.number(),
  family: z.string(),
  lineHeight: z.string(),
  letterSpacing: z.string(),
  tag: z.string(),
  sample: z.string(),
});
const countedSchema = z.object({ value: z.string(), count: z.number() });

const cloneSchema = z.object({
  slug: z.string(),
  host: z.string(),
  url: z.url(),
  title: z.string(),
  pages: z.number(),
  frameworks: z.array(z.enum(['next', 'astro'])),
  clonedAt: z.string().nullable(),
  scores: z.object({ desktop: z.number().nullable(), mobile: z.number().nullable(), built: z.number().nullable() }),
  images: z.object({ thumb: z.string().optional(), full: z.string().optional(), mobile: z.string().optional() }),
  system: z.object({
    pageHeight: z.number(),
    palette: z.array(swatchSchema),
    fonts: z.array(fontSchema),
    scale: z.array(typeStyleSchema),
    radii: z.array(countedSchema),
    shadows: z.array(countedSchema),
  }),
});

export type Swatch = z.infer<typeof swatchSchema>;
export type Font = z.infer<typeof fontSchema>;
export type TypeStyle = z.infer<typeof typeStyleSchema>;
export type Clone = z.infer<typeof cloneSchema>;
export type ScoreKey = keyof Clone['scores'];

export const clones: readonly Clone[] = z.array(cloneSchema).parse(data);

export function getClone(slug: string): Clone | undefined {
  return clones.find((clone) => clone.slug === slug);
}

export function neighbours(slug: string): { prev: Clone; next: Clone } | undefined {
  const index = clones.findIndex((clone) => clone.slug === slug);
  const prev = clones.at(index - 1);
  const next = clones.at((index + 1) % clones.length);
  return index === -1 || !prev || !next ? undefined : { prev, next };
}

export function rankedBy(key: ScoreKey, limit: number): Clone[] {
  return clones
    .filter((clone) => clone.scores[key] !== null)
    .toSorted((a, b) => (b.scores[key] ?? 0) - (a.scores[key] ?? 0))
    .slice(0, limit);
}

const GENERIC_FONTS: Readonly<Record<string, string>> = {
  'ui-sans-serif': 'System sans',
  'ui-monospace': 'System mono',
  'ui-serif': 'System serif',
  'system-ui': 'System sans',
  displayFont: 'Custom display',
  plain: 'Plain',
};

export function fontName(family: string): string {
  return GENERIC_FONTS[family] ?? family.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
}

export function uniqueFonts(clone: Clone): Font[] {
  return [...new Map(clone.system.fonts.map((font) => [fontName(font.family), font])).values()];
}

export function percent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(2)}%`;
}

export function accentColor(clone: Clone): string {
  return clone.system.palette.find((swatch) => swatch.role === 'Accent')?.hex ?? '#0a0a0a';
}

export function isLight(hex: string): boolean {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
}

const toSlug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const fontToken = (index: number) => (index === 0 ? 'sans' : index === 1 ? 'alt' : `alt-${index}`);

export function tokensCss(clone: Clone): string {
  const seen = new Map<string, number>();
  const colors = clone.system.palette.map((swatch) => {
    const base = toSlug(swatch.role);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return `  --color-${count > 1 ? `${base}-${count}` : base}: ${swatch.hex};`;
  });
  const lines = [
    ...colors,
    ...clone.system.fonts.map((font, i) => `  --font-${fontToken(i)}: ${font.stack};`),
    ...clone.system.scale.map((style, i) => `  --text-${i + 1}: ${style.size}px;`),
    ...clone.system.radii.filter((radius) => radius.value !== 'full').map((radius, i) => `  --radius-${i + 1}: ${radius.value};`),
    ...clone.system.shadows.map((shadow, i) => `  --shadow-${i + 1}: ${shadow.value};`),
  ];
  return `:root {\n${lines.join('\n')}\n}`;
}
