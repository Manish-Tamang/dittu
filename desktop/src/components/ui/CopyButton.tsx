import { useCopy } from '@/hooks/useCopy';
import { Button } from './Button';
import { Icon } from './Icon';

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const { copied, copy } = useCopy();
  return (
    <Button variant="soft" size="sm" onClick={() => void copy(text)}>
      <Icon name={copied ? 'check' : 'copy'} className="size-3.5" />
      {copied ? 'Copied' : label}
    </Button>
  );
}
