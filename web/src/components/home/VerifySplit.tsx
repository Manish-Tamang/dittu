import Image from 'next/image';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Code } from '@/components/ui/InlineCode';
import { type Clone, percent } from '@/lib/showcase';

function Point({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-ink">{title}</dt>
      <dd className="text-muted">{children}</dd>
    </div>
  );
}

function Screenshot({ src, className }: { src: string; className: string }) {
  return (
    <div className={className}>
      <Image src={src} alt="" width={960} height={600} sizes="450px" className="aspect-[16/10] w-full object-cover object-top" />
    </div>
  );
}

export function VerifySplit({ clone }: { clone: Clone }) {
  const thumb = clone.images.thumb;
  return (
    <section>
      <div className="container-x grid border-x border-t border-line lg:grid-cols-2">
        <div className="px-5 py-16 sm:px-16">
          <h2 className="font-display text-3xl/[1.2] font-medium tracking-[-0.025em] text-ink">
            dittu verify
            <br />
            <span className="text-neutral-400">The pixel diff that keeps refactors honest.</span>
          </h2>
          <Button href="/docs/fidelity" variant="soft" className="mt-6">
            Learn more
          </Button>
          <dl className="mt-16 space-y-6 text-[0.9375rem]/6">
            <Point title="Same capture, both sides">Original and clone are screenshotted the same way at 1440 and 390px.</Point>
            <Point title="Built apps, not just the preview">
              <Code>--build</Code> installs and builds the Next.js and Astro projects, then scores those.
            </Point>
          </dl>
        </div>
        <div className="vault relative flex min-h-[420px] items-center justify-center overflow-hidden p-10">
          {thumb && (
            <div className="relative w-full max-w-md">
              <Screenshot src={thumb} className="rotate-[-4deg] overflow-hidden rounded-xl opacity-60 ring-1 ring-white/10" />
              <Screenshot
                src={thumb}
                className="absolute inset-0 translate-x-6 translate-y-6 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/20"
              />
              <span className="absolute -bottom-10 right-0 rounded-full bg-brand px-3 py-1 font-mono text-sm font-medium text-white shadow-lg">
                {percent(clone.scores.desktop)} match
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
