import { cn } from '@/lib/cn';

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface SegmentedProps<T extends string | number> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

export function Segmented<T extends string | number>({ options, value, onChange, label, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-[10px] bg-neutral-100 p-0.5', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-[0.8125rem] font-medium transition-colors disabled:opacity-40',
            option.value === value ? 'bg-white text-ink shadow-sm' : 'text-neutral-500 hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
