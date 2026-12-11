import { cn } from '@/lib/cn';
import { CopyButton } from './CopyButton';

type Tone = 'ink' | 'light';

interface CopyCommandProps {
  command: string;
  tone?: Tone;
  compact?: boolean;
  className?: string;
}

const TONES: Record<Tone, { box: string; prompt: string; button: string }> = {
  ink: {
    box: 'btn-ink h-11 rounded-xl pl-4 text-[0.8125rem] text-white',
    prompt: 'text-neutral-500',
    button: 'border-l border-white/15 text-neutral-300 hover:bg-white/10 hover:text-white',
  },
  light: {
    box: 'h-10 rounded-[10px] bg-white text-neutral-700 ring-1 ring-neutral-200',
    prompt: 'text-neutral-400',
    button: 'text-neutral-400 hover:bg-neutral-100 hover:text-ink',
  },
};

export function CopyCommand({ command, tone = 'light', compact = false, className }: CopyCommandProps) {
  const style = TONES[tone];
  return (
    <div
      className={cn(
        'flex w-full max-w-full items-center gap-3 pr-1.5 text-left font-mono sm:w-auto',
        style.box,
        tone === 'light' && (compact ? 'pl-3 text-xs' : 'pl-4 text-[0.8125rem]'),
        className,
      )}
    >
      {!compact && <span className={cn('select-none', style.prompt)}>$</span>}
      <code className="min-w-0 flex-1 truncate">{command}</code>
      <CopyButton
        text={command}
        label="Copy command"
        className={cn('grid size-8 shrink-0 place-items-center rounded-lg transition-colors', style.button)}
      />
    </div>
  );
}
