import type { ExtractedPage } from './types.ts';

export function extractDesignSystem(): ExtractedPage {
  interface Rgba {
    r: number;
    g: number;
    b: number;
    a: number;
  }
  interface FontUsage {
    stack: string;
    chars: number;
    weights: Set<string>;
  }
  interface StyleUsage {
    size: number;
    weight: number;
    family: string;
    lineHeight: string;
    letterSpacing: string;
    tag: string;
    sample: string;
    chars: number;
  }
  type Swatch = ExtractedPage['system']['palette'][number];

  const MIN_OPAQUE = 0.5;
  const MERGE_DISTANCE = 24;
  const MAX_ACCENTS = 4;
  const MAX_FONTS = 3;
  const MAX_SCALE = 7;
  const MAX_RADII = 6;
  const MAX_SHADOWS = 3;
  const SAMPLE_LENGTH = 64;
  const MAX_AREA_HEIGHT = 2000;

  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D is unavailable');

  const toRgba = (css: string): Rgba => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = '#000';
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const toHex = ({ r, g, b }: Rgba) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  const saturation = ({ r, g, b }: Rgba) => {
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    return max === 0 ? 0 : (max - min) / max;
  };
  const luminance = ({ r, g, b }: Rgba) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const increment = <K>(map: Map<K, number>, key: K, by = 1) => map.set(key, (map.get(key) ?? 0) + by);
  const sorted = <K>(map: Map<K, number>) => [...map.entries()].sort((a, b) => b[1] - a[1]);
  const total = (map: Map<string, number>) => [...map.values()].reduce((sum, value) => sum + value, 0) || 1;
  const systemFamilies = new Set(['-apple-system', 'blinkmacsystemfont', 'system-ui', 'ui-sans-serif', 'segoe ui']);
  const cleanFamily = (stack: string) => {
    const names = stack.split(',').map((name) => name.replace(/["']/g, '').trim());
    return (names.find((name) => !systemFamilies.has(name.toLowerCase())) ?? names[0] ?? '')
      .replace(/-[0-9a-f]{8,}$/i, '')
      .replace(/^__(.+?)_[0-9a-f]{6}$/i, '$1');
  };

  const colors = { bg: new Map<string, number>(), text: new Map<string, number>(), border: new Map<string, number>() };
  const addColor = (map: Map<string, number>, css: string, weight: number) => {
    if (!css || css === 'transparent' || weight <= 0) return;
    const rgba = toRgba(css);
    if (rgba.a >= MIN_OPAQUE) increment(map, toHex(rgba), weight);
  };

  const fonts = new Map<string, FontUsage>();
  const styles = new Map<string, StyleUsage>();
  const radii = new Map<string, number>();
  const shadows = new Map<string, number>();
  const viewportWidth = innerWidth;

  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const rootBg = toRgba(bodyBg).a > MIN_OPAQUE ? bodyBg : getComputedStyle(document.documentElement).backgroundColor;
  addColor(colors.bg, rootBg, 1);

  for (const element of document.body.querySelectorAll('*')) {
    const rect = element.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2 || rect.left > viewportWidth || rect.right < 0) continue;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;

    addColor(colors.bg, style.backgroundColor, Math.min(rect.width, viewportWidth) * Math.min(rect.height, MAX_AREA_HEIGHT));
    if (parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== 'none') addColor(colors.border, style.borderTopColor, rect.width);

    const radius = style.borderTopLeftRadius;
    if (radius && radius !== '0px' && rect.width >= 16) {
      const px = parseFloat(radius);
      const isFull = radius.includes('%') || px >= Math.min(rect.width, rect.height) / 2 - 1;
      increment(radii, isFull ? 'full' : `${Math.round(px)}px`);
    }
    if (style.boxShadow && style.boxShadow !== 'none') increment(shadows, style.boxShadow);

    const text = [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? '')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    if (text.length < 2) continue;
    const chars = text.length;
    addColor(colors.text, style.color, chars);

    const family = cleanFamily(style.fontFamily);
    const font = fonts.get(family) ?? { stack: style.fontFamily, chars: 0, weights: new Set<string>() };
    font.chars += chars;
    font.weights.add(style.fontWeight);
    fonts.set(family, font);

    const size = Math.round(parseFloat(style.fontSize));
    const key = `${size}|${style.fontWeight}|${family}`;
    const usage = styles.get(key) ?? {
      size,
      weight: Number(style.fontWeight),
      family,
      lineHeight: style.lineHeight === 'normal' ? 'normal' : (parseFloat(style.lineHeight) / parseFloat(style.fontSize)).toFixed(2),
      letterSpacing: style.letterSpacing === 'normal' ? '0' : style.letterSpacing,
      tag: element.tagName.toLowerCase(),
      sample: text.slice(0, SAMPLE_LENGTH),
      chars: 0,
    };
    usage.chars += chars;
    styles.set(key, usage);
  }

  const palette: Swatch[] = [];
  const isNear = (a: string, b: string) => {
    const x = toRgba(a);
    const y = toRgba(b);
    return Math.abs(x.r - y.r) + Math.abs(x.g - y.g) + Math.abs(x.b - y.b) < MERGE_DISTANCE;
  };
  const addSwatch = (hex: string, role: string, share: number): boolean => {
    if (palette.some((swatch) => isNear(swatch.hex, hex))) return false;
    palette.push({ hex, role, share: Math.round(share * 1000) / 10 });
    return true;
  };

  const backgrounds = sorted(colors.bg);
  const texts = sorted(colors.text);
  const bgTotal = total(colors.bg);
  const textTotal = total(colors.text);
  const [mainBg] = backgrounds;
  if (mainBg) addSwatch(mainBg[0], 'Background', mainBg[1] / bgTotal);

  const bgLuminance = mainBg ? luminance(toRgba(mainBg[0])) : 1;
  const contrast = (hex: string) => Math.abs(luminance(toRgba(hex)) - bgLuminance);
  const neutralText = texts
    .filter(([hex, weight]) => saturation(toRgba(hex)) < 0.2 && weight / textTotal > 0.03)
    .slice(0, 2)
    .sort((a, b) => contrast(b[0]) - contrast(a[0]));
  neutralText.forEach(([hex, weight], i) => addSwatch(hex, i === 0 ? 'Text' : 'Muted text', weight / textTotal));
  const [mainText] = texts;
  if (neutralText.length === 0 && mainText) addSwatch(mainText[0], 'Text', mainText[1] / textTotal);

  for (const [hex, weight] of backgrounds.slice(1, 8)) {
    if (saturation(toRgba(hex)) < 0.15 && weight / bgTotal > 0.01) addSwatch(hex, 'Surface', weight / bgTotal);
  }
  const [mainBorder] = sorted(colors.border);
  if (mainBorder) addSwatch(mainBorder[0], 'Border', mainBorder[1] / total(colors.border));

  const accents = new Map<string, number>();
  for (const [map, scale] of [
    [colors.bg, 1 / bgTotal],
    [colors.text, 1 / textTotal],
  ] as const) {
    for (const [hex, weight] of map) {
      const rgba = toRgba(hex);
      const lum = luminance(rgba);
      if (saturation(rgba) > 0.35 && lum > 0.08 && lum < 0.95) increment(accents, hex, weight * scale);
    }
  }
  let accentCount = 0;
  for (const [hex, share] of sorted(accents)) {
    if (accentCount >= MAX_ACCENTS) break;
    if (addSwatch(hex, 'Accent', share)) accentCount++;
  }

  const fontList = [...fonts.entries()]
    .sort((a, b) => b[1].chars - a[1].chars)
    .slice(0, MAX_FONTS)
    .map(([family, usage]) => ({
      family,
      stack: usage.stack,
      share: Math.round((usage.chars / textTotal) * 1000) / 10,
      weights: [...usage.weights].map(Number).sort((a, b) => a - b),
    }));

  const bySize = new Map<number, StyleUsage>();
  for (const usage of styles.values()) {
    const current = bySize.get(usage.size);
    if (!current || usage.chars > current.chars) bySize.set(usage.size, usage);
  }
  const scale = [...bySize.values()]
    .filter((usage) => usage.chars >= 8 || usage.size >= 28)
    .sort((a, b) => b.size - a.size)
    .filter((usage, i, all) => i === 0 || (all[i - 1]?.size ?? Infinity) - usage.size >= 2)
    .slice(0, MAX_SCALE)
    .map(({ chars: _chars, ...usage }) => usage);

  return {
    title: document.title,
    system: {
      pageHeight: document.documentElement.scrollHeight,
      palette,
      fonts: fontList,
      scale,
      radii: sorted(radii)
        .slice(0, MAX_RADII)
        .map(([value, count]) => ({ value, count })),
      shadows: sorted(shadows)
        .slice(0, MAX_SHADOWS)
        .map(([value, count]) => ({ value, count })),
    },
  };
}
