import Image from 'next/image';
import { WindowDots } from '@/components/ui/WindowDots';
import { cn } from '@/lib/cn';
import { type Clone, accentColor, fontName, percent } from '@/lib/showcase';

interface ProductWindowProps {
  featured: Clone;
  recent: readonly Clone[];
}

const TARGETS = ['Static preview', 'Next.js', 'Astro'] as const;
const PREVIEWS = ['Preview', 'Next.js'] as const;
const captureSteps = (url: string) => [
  `Capturing ${url} at 1440 and 390px`,
  'Freezing timers so carousels hold still',
  'Keeping the original CSS in cascade order',
];

function Sidebar({ recent }: { recent: readonly Clone[] }) {
  return (
    <aside className="hidden w-[230px] shrink-0 flex-col border-r border-neutral-100 bg-neutral-50/80 p-3 md:flex">
      <div className="px-1.5 py-1">
        <WindowDots />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-1.5">
        {recent.map((clone) => (
          <span
            key={clone.slug}
            className="grid h-10 place-items-center rounded-lg bg-neutral-200/60 font-display text-sm font-bold"
            style={{ color: accentColor(clone) }}
          >
            {clone.host.charAt(0).toUpperCase()}
          </span>
        ))}
      </div>
      <p className="mt-5 px-2 text-xs font-medium text-neutral-400">Clones</p>
      <ul className="mt-1.5 space-y-0.5">
        {recent.map((clone, i) => (
          <li
            key={clone.slug}
            className={cn(
              'flex items-center justify-between rounded-lg px-2 py-1.5 text-ink/80',
              i === 0 && 'bg-white font-medium text-ink shadow-sm ring-1 ring-black/5',
            )}
          >
            <span className="truncate">{clone.host}</span>
            <span className="font-mono text-[0.6875rem] text-neutral-400">{clone.scores.desktop?.toFixed(1)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 px-2 text-xs font-medium text-neutral-400">Targets</p>
      <ul className="mt-1.5 space-y-0.5 text-ink/80">
        {TARGETS.map((target) => (
          <li key={target} className="px-2 py-1.5">
            {target}
          </li>
        ))}
      </ul>
    </aside>
  );
}

function RunLog({ clone }: { clone: Clone }) {
  return (
    <div className="min-w-0 flex-1 space-y-3.5 overflow-hidden p-5 text-left">
      <p className="font-medium text-ink">Clone {clone.host} into Next.js and Astro</p>
      <ul className="space-y-3 text-neutral-500">
        {captureSteps(clone.url).map((step) => (
          <li key={step} className="flex gap-2.5">
            <span className="text-neutral-300">◌</span> {step}
          </li>
        ))}
      </ul>
      <p className="text-ink/85">
        Captured the live DOM, {clone.system.fonts.length} font families and {clone.system.palette.length} colours. Exporting both
        frameworks in parallel, then scoring each against the original.
      </p>
      <ul className="space-y-2.5 border-l border-neutral-200 pl-4">
        {TARGETS.map((target) => (
          <li key={target} className="flex items-center justify-between gap-3">
            <span className="text-neutral-500">
              Built <span className="font-medium text-ink">{target}</span>
            </span>
            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[0.6875rem] text-emerald-700">
              {percent(clone.scores.desktop)}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-neutral-500">
        Design system:{' '}
        <span className="font-medium text-ink">{clone.system.fonts.map((font) => fontName(font.family)).join(', ')}</span>
      </p>
      <div className="flex gap-1.5">
        {clone.system.palette.map((swatch) => (
          <span key={swatch.hex} className="size-6 rounded-md ring-1 ring-black/10" style={{ background: swatch.hex }} />
        ))}
      </div>
    </div>
  );
}

function PreviewStack({ clone }: { clone: Clone }) {
  const thumb = clone.images.thumb;
  if (!thumb) return null;
  return (
    <div className="hidden w-[44%] shrink-0 space-y-3 overflow-hidden bg-neutral-50/60 p-3 lg:block">
      {PREVIEWS.map((label) => (
        <div key={label} className="overflow-hidden rounded-xl bg-white ring-1 ring-black/[0.08]">
          <div className="flex items-center justify-between bg-neutral-100 px-3 py-1.5 text-xs font-medium text-ink">
            {label} · {clone.host}
            <span className="font-mono text-emerald-600">{percent(clone.scores.desktop)}</span>
          </div>
          <Image
            src={thumb}
            alt=""
            width={960}
            height={600}
            sizes="520px"
            className="aspect-[16/9] w-full object-cover object-top"
          />
        </div>
      ))}
    </div>
  );
}

export function ProductWindow({ featured, recent }: ProductWindowProps) {
  return (
    <div className="relative mx-auto mt-16 max-w-[1288px] px-3 sm:px-14">
      <div className="flex h-[520px] overflow-hidden rounded-t-2xl bg-white/95 text-[0.8125rem] shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_20px_50px_-20px_rgb(0_0_0/0.25)] sm:h-[590px]">
        <Sidebar recent={recent} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-11 items-center gap-3 border-b border-neutral-100 px-4 text-neutral-500">
            <span>‹</span>
            <span>›</span>
            <span className="truncate">
              <span className="font-medium text-ink">dittu</span> · clone {featured.url}
            </span>
          </div>
          <div className="flex min-h-0 flex-1">
            <RunLog clone={featured} />
            <PreviewStack clone={featured} />
          </div>
        </div>
      </div>
    </div>
  );
}
