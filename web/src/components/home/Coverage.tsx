import { Heading } from '@/components/ui/Heading';
import { Icon, type IconName } from '@/components/ui/Icon';
import { RichText } from '@/components/ui/InlineCode';
import { Section } from '@/components/ui/Section';
import { type SupportLevel, support } from '@/content/site';
import { cn } from '@/lib/cn';

const HIGHLIGHTS: readonly { title: string; body: string }[] = [
  {
    title: 'Any framework',
    body: 'Works on the post-hydration DOM, so Next.js, Astro, Vue or plain HTML all come out the same way.',
  },
  { title: 'Original CSS', body: 'Kept in cascade order, CSS-in-JS included. Hover states and media queries still work.' },
  { title: 'Motion replayed', body: 'Scroll reveals from AOS, Framer Motion and GSAP are recorded and played back.' },
  { title: 'Not the backend', body: 'Auth, data fetching and forms are left out. You get the frontend, ready to wire up.' },
];

const LEVELS: Record<SupportLevel, { icon: IconName; className: string }> = {
  yes: { icon: 'check', className: 'bg-emerald-50 text-emerald-600' },
  partial: { icon: 'minus', className: 'bg-amber-50 text-amber-600' },
  no: { icon: 'x', className: 'bg-red-50 text-red-500' },
};

export function Coverage() {
  return (
    <Section id="support" wash>
      <Heading label="Coverage" title="Honest about what it copies." align="center">
        It copies the look, not the logic. Here is what that means in practice.
      </Heading>
      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:-mx-28 lg:grid-cols-4">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="rounded-2xl bg-white p-5">
            <p className="text-[0.9375rem]/6 text-muted">
              <span className="font-medium text-ink">{item.title}</span> {item.body}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-12 overflow-x-auto rounded-2xl bg-white lg:-mx-28">
        <table className="w-full min-w-[560px] text-left text-[0.9375rem]">
          <tbody className="divide-y divide-neutral-100">
            {support.map((row) => (
              <tr key={row.site}>
                <td className="px-5 py-3.5 text-ink">{row.site}</td>
                <td className="px-5 py-3.5 text-muted">
                  <span className="flex items-center gap-2.5">
                    <span className={cn('grid size-5 shrink-0 place-items-center rounded-md', LEVELS[row.level].className)}>
                      <Icon name={LEVELS[row.level].icon} className="size-3" />
                    </span>
                    <RichText text={row.note} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
