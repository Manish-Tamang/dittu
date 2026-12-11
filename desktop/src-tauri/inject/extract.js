(() => {
  const SETTLE_MS = 800;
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

  const toRgba = (css) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = '#000';
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const toHex = ({ r, g, b }) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  const saturation = ({ r, g, b }) => {
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    return max === 0 ? 0 : (max - min) / max;
  };
  const luminance = ({ r, g, b }) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const increment = (map, key, by = 1) => map.set(key, (map.get(key) ?? 0) + by);
  const sorted = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);
  const total = (map) => [...map.values()].reduce((sum, value) => sum + value, 0) || 1;
  const cleanFamily = (stack) =>
    (stack.split(',')[0] ?? '')
      .replace(/["']/g, '')
      .trim()
      .replace(/-[0-9a-f]{8,}$/i, '')
      .replace(/^__(.+?)_[0-9a-f]{6}$/i, '$1');

  const extract = () => {
    const colors = { bg: new Map(), text: new Map(), border: new Map() };
    const addColor = (map, css, weight) => {
      if (!css || css === 'transparent' || weight <= 0) return;
      const rgba = toRgba(css);
      if (rgba.a >= MIN_OPAQUE) increment(map, toHex(rgba), weight);
    };
    const fonts = new Map();
    const styles = new Map();
    const radii = new Map();
    const shadows = new Map();
    const viewportWidth = innerWidth;

    const bodyBg = getComputedStyle(document.body).backgroundColor;
    addColor(
      colors.bg,
      toRgba(bodyBg).a > MIN_OPAQUE ? bodyBg : getComputedStyle(document.documentElement).backgroundColor,
      1,
    );

    for (const element of document.body.querySelectorAll('*')) {
      const rect = element.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2 || rect.left > viewportWidth || rect.right < 0) continue;
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') continue;

      addColor(
        colors.bg,
        style.backgroundColor,
        Math.min(rect.width, viewportWidth) * Math.min(rect.height, MAX_AREA_HEIGHT),
      );
      if (parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== 'none')
        addColor(colors.border, style.borderTopColor, rect.width);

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
      const font = fonts.get(family) ?? { stack: style.fontFamily, chars: 0, weights: new Set() };
      font.chars += chars;
      font.weights.add(style.fontWeight);
      fonts.set(family, font);

      const size = Math.round(parseFloat(style.fontSize));
      const key = `${size}|${style.fontWeight}|${family}`;
      const usage = styles.get(key) ?? {
        size,
        weight: Number(style.fontWeight),
        family,
        lineHeight:
          style.lineHeight === 'normal'
            ? 'normal'
            : (parseFloat(style.lineHeight) / parseFloat(style.fontSize)).toFixed(2),
        letterSpacing: style.letterSpacing === 'normal' ? '0' : style.letterSpacing,
        tag: element.tagName.toLowerCase(),
        sample: text.slice(0, SAMPLE_LENGTH),
        chars: 0,
      };
      usage.chars += chars;
      styles.set(key, usage);
    }

    const palette = [];
    const isNear = (a, b) => {
      const x = toRgba(a);
      const y = toRgba(b);
      return Math.abs(x.r - y.r) + Math.abs(x.g - y.g) + Math.abs(x.b - y.b) < MERGE_DISTANCE;
    };
    const addSwatch = (hex, role, share) => {
      if (palette.some((swatch) => isNear(swatch.hex, hex))) return false;
      palette.push({ hex, role, share: Math.round(share * 1000) / 10 });
      return true;
    };

    const backgrounds = sorted(colors.bg);
    const texts = sorted(colors.text);
    const bgTotal = total(colors.bg);
    const textTotal = total(colors.text);
    const mainBg = backgrounds[0];
    if (mainBg) addSwatch(mainBg[0], 'Background', mainBg[1] / bgTotal);

    const bgLuminance = mainBg ? luminance(toRgba(mainBg[0])) : 1;
    const contrast = (hex) => Math.abs(luminance(toRgba(hex)) - bgLuminance);
    const neutralText = texts
      .filter(([hex, weight]) => saturation(toRgba(hex)) < 0.2 && weight / textTotal > 0.03)
      .slice(0, 2)
      .sort((a, b) => contrast(b[0]) - contrast(a[0]));
    neutralText.forEach(([hex, weight], i) => addSwatch(hex, i === 0 ? 'Text' : 'Muted text', weight / textTotal));
    if (neutralText.length === 0 && texts[0]) addSwatch(texts[0][0], 'Text', texts[0][1] / textTotal);

    for (const [hex, weight] of backgrounds.slice(1, 8)) {
      if (saturation(toRgba(hex)) < 0.15 && weight / bgTotal > 0.01) addSwatch(hex, 'Surface', weight / bgTotal);
    }
    const mainBorder = sorted(colors.border)[0];
    if (mainBorder) addSwatch(mainBorder[0], 'Border', mainBorder[1] / total(colors.border));

    const accents = new Map();
    for (const [map, scale] of [
      [colors.bg, 1 / bgTotal],
      [colors.text, 1 / textTotal],
    ]) {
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

    const bySize = new Map();
    for (const usage of styles.values()) {
      const current = bySize.get(usage.size);
      if (!current || usage.chars > current.chars) bySize.set(usage.size, usage);
    }
    const scale = [...bySize.values()]
      .filter((usage) => usage.chars >= 8 || usage.size >= 28)
      .sort((a, b) => b.size - a.size)
      .filter((usage, i, all) => i === 0 || all[i - 1].size - usage.size >= 2)
      .slice(0, MAX_SCALE)
      .map(({ chars: _chars, ...usage }) => usage);

    return {
      palette,
      fonts: fontList,
      scale,
      radii: sorted(radii)
        .slice(0, MAX_RADII)
        .map(([value, count]) => ({ value, count })),
      shadows: sorted(shadows)
        .slice(0, MAX_SHADOWS)
        .map(([value, count]) => ({ value, count })),
    };
  };

  const report = () => {
    try {
      window.parent.postMessage({ type: 'dittu:design-system', system: extract() }, '*');
    } catch (error) {
      window.parent.postMessage({ type: 'dittu:design-system-error', message: String(error) }, '*');
    }
  };

  const schedule = () => setTimeout(report, SETTLE_MS);
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
})();
