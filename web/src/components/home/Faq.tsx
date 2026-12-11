import { Icon } from '@/components/ui/Icon';
import { Section } from '@/components/ui/Section';
import { faq } from '@/content/site';

export function Faq() {
  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-ink">Questions</h2>
        <div className="divide-y divide-neutral-200 border-y border-neutral-200">
          {faq.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-medium text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-neutral-400 transition-transform group-open:rotate-45">
                  <Icon name="x" className="size-4 rotate-45" />
                </span>
              </summary>
              <p className="mt-3 text-[0.9375rem]/7 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
