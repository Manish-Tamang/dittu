export type Framework = 'next' | 'astro';
export type Styling = 'css' | 'tailwind';
export type Target = 'preview' | 'next' | 'astro';

export interface Settings {
  command: string;
  workspace: string;
}

export interface CloneOptions {
  url: string;
  outDir?: string;
  frameworks: Framework[];
  styling: Styling;
  pages: number;
  build: boolean;
  remove: string[];
  waitMs?: number;
}

export interface PageRef {
  route: string;
  url: string;
}

export interface Band {
  y: number;
  height: number;
  score: number;
}

export interface Shot {
  target: Target;
  route: string;
  width: number;
  score: number;
  reference: string | null;
  capture: string | null;
  diff: string | null;
  worstBands: Band[];
}

export interface Outputs {
  preview: string | null;
  next: string | null;
  astro: string | null;
}

export interface CloneEntry {
  outDir: string;
  url: string;
  host: string;
  createdAt: string | null;
  styling: Styling | null;
  pages: PageRef[];
  frameworks: Framework[];
  outputs: Outputs;
  shots: Shot[];
  lowest: number | null;
  passed: boolean | null;
  errors: string[];
  warnings: Record<string, string[]>;
  failedAssets: number;
}

export interface LogEvent {
  jobId: string;
  line: string;
}

export type FinishedEvent =
  | { status: 'succeeded'; jobId: string; outDir: string }
  | { status: 'failed'; jobId: string; error: string }
  | { status: 'cancelled'; jobId: string };

export interface Swatch {
  hex: string;
  role: string;
  share: number;
}

export interface FontUsage {
  family: string;
  stack: string;
  share: number;
  weights: number[];
}

export interface TypeStyle {
  size: number;
  weight: number;
  family: string;
  lineHeight: string;
  letterSpacing: string;
  tag: string;
  sample: string;
}

export interface Counted {
  value: string;
  count: number;
}

export interface DesignSystem {
  palette: Swatch[];
  fonts: FontUsage[];
  scale: TypeStyle[];
  radii: Counted[];
  shadows: Counted[];
}
