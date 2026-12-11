import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { type Clone, percent } from '@/lib/showcase';

const PASS_SCORE = 95;
const FRAMEWORK_NAMES = { next: 'Next.js', astro: 'Astro' } as const;
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });

function scoreRows(clone: Clone): { label: string; value: number | null }[] {
  return [
    { label: 'Desktop · 1440px', value: clone.scores.desktop },
    { label: 'Mobile · 390px', value: clone.scores.mobile },
    ...(clone.scores.built === null ? [] : [{ label: 'Built apps (lowest)', value: clone.scores.built }]),
  ];
}

function scoreColor(value: number | null): string {
  if (value === null) return 'text-neutral-300';
  return value >= PASS_SCORE ? 'text-ink' : 'text-amber-600';
}

export function SiteHeader({ clone }: { clone: Clone }) {
  const facts = [
    `${clone.pages} ${clone.pages === 1 ? 'page' : 'pages'}`,
    clone.frameworks.map((framework) => FRAMEWORK_NAMES[framework]).join(' + '),
    clone.clonedAt ? `Cloned ${dateFormat.format(new Date(clone.clonedAt))}` : '',
  ].filter(Boolean);

  return (
    <section className="container-x border-x border-line px-5 pb-14 pt-16 sm:px-16">
      <Link href="/showcase" className="text-[0.9375rem] font-medium text-brand-ink hover:underline">
        ‹ Showcase
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <h1 className="font-display text-[2.75rem]/[1.05] font-medium tracking-[-0.03em] text-ink sm:text-6xl/[1.05]">
            {clone.host}
          </h1>
          <p className="mt-4 max-w-xl text-lg/8 text-muted">{clone.title}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem] text-muted">
            <a
              href={clone.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-ink hover:text-brand-ink"
            >
              Visit original <Icon name="arrow" className="size-3" />
            </a>
            {facts.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
          {scoreRows(clone).map((row) => (
            <div key={row.label}>
              <dt className="text-sm text-muted">{row.label}</dt>
              <dd className={cn('mt-1 font-mono text-2xl font-medium', scoreColor(row.value))}>{percent(row.value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
