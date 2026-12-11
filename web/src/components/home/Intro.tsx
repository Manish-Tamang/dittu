import { Eyebrow } from '@/components/ui/Eyebrow';

export function Intro() {
  return (
    <section>
      <div className="container-x border-x border-line px-5 py-24 sm:px-16 lg:px-36">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <Eyebrow href="/docs">Introducing dittu</Eyebrow>
          <div className="space-y-8 text-[1.375rem]/[1.55] tracking-[-0.01em] text-muted">
            <p>
              <span className="text-ink">Most cloners screenshot a page and ask an LLM to redraw it.</span> The result looks close
              and breaks the moment you scroll, resize or hover.
            </p>
            <p>
              <span className="text-ink">dittu copies what the browser actually rendered.</span> The live DOM, the original CSS,
              every font and image, then screenshots both and checks the result. Because &quot;looks close&quot; isn&apos;t
              99.95%.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
