import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, TextInput } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Segmented } from '@/components/ui/Segmented';
import { Toggle } from '@/components/ui/Toggle';
import { isValidUrl, normalizeUrl } from '@/lib/format';
import type { CloneOptions, Framework, Styling } from '@/lib/types';

type FrameworkChoice = 'both' | Framework | 'none';

const FRAMEWORK_OPTIONS = [
  { value: 'both', label: 'Next.js + Astro' },
  { value: 'next', label: 'Next.js' },
  { value: 'astro', label: 'Astro' },
  { value: 'none', label: 'Preview only' },
] as const;

const STYLING_OPTIONS = [
  { value: 'css', label: 'Original CSS' },
  { value: 'tailwind', label: 'Tailwind' },
] as const;

const FRAMEWORKS: Record<FrameworkChoice, Framework[]> = {
  both: ['next', 'astro'],
  next: ['next'],
  astro: ['astro'],
  none: [],
};

const MAX_PAGES = 50;

interface CloneFormProps {
  disabled: boolean;
  onSubmit: (options: CloneOptions) => void;
}

function parseSelectors(value: string): string[] {
  return value
    .split(/[\n,]/)
    .map((selector) => selector.trim())
    .filter(Boolean);
}

export function CloneForm({ disabled, onSubmit }: CloneFormProps) {
  const [url, setUrl] = useState('');
  const [frameworks, setFrameworks] = useState<FrameworkChoice>('both');
  const [styling, setStyling] = useState<Styling>('css');
  const [pages, setPages] = useState(1);
  const [build, setBuild] = useState(false);
  const [remove, setRemove] = useState('');
  const [waitMs, setWaitMs] = useState('');

  const valid = isValidUrl(url);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid || disabled) return;
    const wait = Number.parseInt(waitMs, 10);
    onSubmit({
      url: normalizeUrl(url),
      frameworks: FRAMEWORKS[frameworks],
      styling,
      pages,
      build: build && frameworks !== 'none',
      remove: parseSelectors(remove),
      waitMs: Number.isFinite(wait) ? wait : undefined,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="sky rounded-2xl p-5">
        <label htmlFor="clone-url" className="text-[0.8125rem] font-medium text-ink/80">
          Website to clone
        </label>
        <div className="mt-2 flex gap-2">
          <TextInput
            id="clone-url"
            autoFocus
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://gole.codes"
            spellCheck={false}
            className="h-11 text-[0.9375rem] shadow-sm"
          />
          <Button type="submit" variant="primary" disabled={!valid || disabled} className="h-11 px-5">
            <Icon name="layers" />
            Clone
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Output">
          <Segmented label="Frameworks" options={FRAMEWORK_OPTIONS} value={frameworks} onChange={setFrameworks} />
        </Field>
        <Field label="Styling" hint="Tailwind converts rules only where it renders identically.">
          <Segmented label="Styling" options={STYLING_OPTIONS} value={styling} onChange={setStyling} />
        </Field>
        <Field label="Pages to crawl" hint="Same-site pages, links rewired between them.">
          <TextInput
            type="number"
            min={1}
            max={MAX_PAGES}
            value={pages}
            onChange={(event) => setPages(Math.min(MAX_PAGES, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
        <Field label="Extra wait after load (ms)" hint="For slow animations or lazy content.">
          <TextInput type="number" min={0} max={30000} placeholder="1500" value={waitMs} onChange={(event) => setWaitMs(event.target.value)} />
        </Field>
      </div>

      <Field label="Remove elements" hint="CSS selectors, comma or line separated. Useful for cookie banners and chat widgets.">
        <textarea
          value={remove}
          onChange={(event) => setRemove(event.target.value)}
          rows={2}
          spellCheck={false}
          placeholder="#cookie-banner, .intercom-launcher"
          className="w-full rounded-[10px] bg-white px-3 py-2 font-mono text-[0.8125rem] text-ink outline-none ring-1 ring-line placeholder:text-neutral-400 focus:ring-2 focus:ring-sky-300"
        />
      </Field>

      <Toggle
        checked={build && frameworks !== 'none'}
        onChange={setBuild}
        label="Build and score the generated apps"
        description="Installs dependencies and builds Next.js / Astro, then scores them. Several minutes slower."
      />
    </form>
  );
}
