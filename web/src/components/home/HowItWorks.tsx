import { Heading } from '@/components/ui/Heading';
import { RichText } from '@/components/ui/InlineCode';
import { Section } from '@/components/ui/Section';
import { steps } from '@/content/site';
import { FeatureCard, GlassPanel } from './FeatureCard';

const stepBody = (title: string) => steps.find((step) => step.title === title)?.body ?? '';

export function HowItWorks() {
  return (
    <>
      <Section id="how-it-works" wash>
        <Heading label="How it works" href="/docs/architecture" title="Any site you can open, dittu can copy." align="center" />
        <p className="mx-auto mt-14 max-w-2xl text-[1.0625rem]/8 text-ink/85">
          Unlike tools that guess from a screenshot, dittu runs a deterministic pipeline in a real browser. It captures the page,
          exports it to the framework you pick, and proves the result with pixel diffs at desktop and mobile.
        </p>
      </Section>
      <Section flush>
        <div className="grid gap-6 md:grid-cols-3">
          <FeatureCard mesh="mesh-pink" title="Capture" description={<RichText text={stepBody('Capture')} />}>
            <GlassPanel>
              <p className="text-neutral-400">› Capturing</p>
              <p>761,605 chars of markup, 9 stylesheets</p>
              <p>8 animations · 4 JS-responsive</p>
            </GlassPanel>
          </FeatureCard>
          <FeatureCard mesh="mesh-sky" title="Export" description={<RichText text={stepBody('Export')} />}>
            <GlassPanel>
              <p className="text-emerald-600">✓ Next.js project</p>
              <p className="text-emerald-600">✓ Astro project</p>
              <p className="text-neutral-400">76 components · 11 sections</p>
            </GlassPanel>
          </FeatureCard>
          <FeatureCard mesh="mesh-mint" title="Verify" description={<RichText text={stepBody('Verify')} />}>
            <GlassPanel className="whitespace-pre">
              <p>
                preview 1440px <span className="text-emerald-600">99.95%</span>
              </p>
              <p>
                next    1440px <span className="text-emerald-600">99.95%</span>
              </p>
              <p>
                astro   390px  <span className="text-emerald-600">99.89%</span>
              </p>
            </GlassPanel>
          </FeatureCard>
        </div>
      </Section>
    </>
  );
}
