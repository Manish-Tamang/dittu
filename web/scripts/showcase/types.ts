import type { Clone } from '../../src/lib/showcase.ts';

export type DesignSystem = Clone['system'];
export type Scores = Clone['scores'];
export type Images = Clone['images'];
export type { Clone };

export interface ExtractedPage {
  title: string;
  system: DesignSystem;
}

export interface CloneManifest {
  startUrl?: string;
  pages?: { route: string; url: string }[];
  frameworks?: Clone['frameworks'];
  createdAt?: string;
}

export interface ReportResult {
  target: string;
  route: string;
  width: number;
  diff: { score: number };
}
