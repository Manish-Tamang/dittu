import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import type { LogLevel, LogLine } from '@/lib/log';

const LEVELS: Record<LogLevel, { mark: string; className: string }> = {
  step: { mark: '›', className: 'text-sky-300' },
  ok: { mark: '✓', className: 'text-emerald-400' },
  warn: { mark: '!', className: 'text-amber-300' },
  error: { mark: '✗', className: 'text-red-400' },
  info: { mark: ' ', className: 'text-neutral-500' },
  plain: { mark: ' ', className: 'text-neutral-300' },
};

const STICK_DISTANCE = 200;

export function LogStream({ lines, waiting }: { lines: readonly LogLine[]; waiting: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const nearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < STICK_DISTANCE;
    if (nearBottom) element.scrollTop = element.scrollHeight;
  }, [lines.length]);

  return (
    <div ref={scroller} className="h-full overflow-y-auto rounded-2xl bg-neutral-950 p-4 font-mono text-[0.75rem]/5">
      {lines.length === 0 && waiting && <p className="text-neutral-500">Starting dittu… the first run downloads it and Chromium.</p>}
      {lines.map((line, i) => {
        const level = LEVELS[line.level];
        return (
          <p key={i} className={cn('whitespace-pre-wrap break-all', level.className)}>
            <span className="mr-2 select-none">{level.mark}</span>
            {line.text}
          </p>
        );
      })}
    </div>
  );
}
