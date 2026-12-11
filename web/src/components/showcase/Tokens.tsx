import { CopyButton } from '@/components/ui/CopyButton';
import { CopyCommand } from '@/components/ui/CopyCommand';
import { type Clone, tokensCss } from '@/lib/showcase';
import { DetailSection } from './DetailSection';

export function Tokens({ clone }: { clone: Clone }) {
  const tokens = tokensCss(clone);
  return (
    <DetailSection
      title="Tokens"
      aside={
        <CopyButton
          text={tokens}
          label="Copy tokens"
          className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-neutral-100 px-3.5 text-sm font-medium text-ink hover:bg-neutral-200/70"
        >
          Copy tokens
        </CopyButton>
      }
    >
      <p className="mt-2 text-muted">The system above as CSS custom properties.</p>
      <pre className="mt-6 overflow-x-auto rounded-2xl bg-neutral-950 p-6 font-mono text-[0.8125rem]/6 text-neutral-300">
        <code>{tokens}</code>
      </pre>
      <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <CopyCommand command={`npx @manishtamang/dittu clone ${clone.url}`} tone="ink" />
        <span className="text-sm text-muted">Clone it yourself. Mind the site&apos;s licence.</span>
      </div>
    </DetailSection>
  );
}
