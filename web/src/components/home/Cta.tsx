import { Button } from '@/components/ui/Button';
import { CopyCommand } from '@/components/ui/CopyCommand';

export function Cta() {
  return (
    <section className="border-t border-line">
      <div className="container-x px-5 pt-24 sm:px-6">
        <div className="cta-glow relative overflow-hidden rounded-[24px] px-5 py-28 text-center">
          <div className="dots pointer-events-none absolute inset-0" />
          <h2 className="relative font-display text-4xl/[1.12] font-medium tracking-[-0.03em] text-ink sm:text-5xl/[1.1]">
            Copy the look, keep the code.
            <br /> Start cloning today.
          </h2>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <CopyCommand command="npx @manishtamang/dittu clone https://gole.codes" tone="ink" />
            <Button href="/docs" variant="secondary" size="lg">
              Read the docs
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
