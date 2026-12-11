import { Nav } from '@/components/layout/Nav';
import { CopyCommand } from '@/components/ui/CopyCommand';
import { getRelease } from '@/lib/github';
import type { Clone } from '@/lib/showcase';
import { ProductWindow } from './ProductWindow';

interface HeroProps {
  featured: Clone;
  recent: readonly Clone[];
}

export async function Hero({ featured, recent }: HeroProps) {
  const release = await getRelease();
  return (
    <section className="p-2 sm:p-4">
      <div className="sky relative overflow-hidden rounded-[28px] shadow-[0_24px_60px_-30px_rgb(14_116_164/0.35)]">
        <div className="sky-clouds pointer-events-none absolute inset-0" />
        <Nav overlay />
        <div className="relative px-5 pt-32 text-center sm:pt-36">
          <a
            href={release.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-white/50 px-3 py-1 text-[0.8125rem] font-medium text-ink/80 ring-1 ring-white/80 backdrop-blur transition-colors hover:bg-white/70"
          >
            dittu v{release.version} is out <span className="text-ink/50">›</span>
          </a>
          <h1 className="mx-auto mt-6 max-w-4xl font-display text-[2.75rem]/[1.05] font-medium tracking-[-0.03em] text-ink sm:text-[4rem]/[1.05]">
            Clone any website,
            <br className="hidden sm:block" /> then make it yours.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg/7 text-ink/65">
            An editable Next.js or Astro project, plus the site&apos;s design system, verified pixel by pixel.
          </p>
          <div className="mt-8 flex justify-center">
            <CopyCommand command="npx @manishtamang/dittu" tone="ink" />
          </div>
        </div>
        <ProductWindow featured={featured} recent={recent} />
      </div>
    </section>
  );
}
