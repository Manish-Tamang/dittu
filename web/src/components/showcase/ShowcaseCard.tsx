import Image from 'next/image';
import Link from 'next/link';
import { type Clone, fontName, percent } from '@/lib/showcase';
import { Swatches } from './Swatches';

const MAX_FONTS = 2;

export function ShowcaseCard({ clone }: { clone: Clone }) {
  const fonts = [...new Set(clone.system.fonts.map((font) => fontName(font.family)))].slice(0, MAX_FONTS);
  return (
    <Link href={`/showcase/${clone.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-neutral-100 ring-1 ring-black/[0.06]">
        {clone.images.thumb && (
          <Image
            src={clone.images.thumb}
            alt={`${clone.host} home page, as captured by dittu`}
            width={960}
            height={600}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          />
        )}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 font-mono text-xs font-medium text-ink shadow-sm ring-1 ring-black/5 backdrop-blur">
          {percent(clone.scores.desktop)}
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4 px-1">
        <p className="text-[0.9375rem]/6">
          <span className="font-medium text-ink">{clone.host}</span> <span className="text-muted">{fonts.join(' · ')}</span>
        </p>
        <Swatches palette={clone.system.palette} />
      </div>
    </Link>
  );
}
