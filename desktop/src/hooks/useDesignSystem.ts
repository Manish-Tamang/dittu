import { useEffect, useState } from 'react';
import { isDesignSystem } from '@/lib/tokens';
import type { DesignSystem } from '@/lib/types';

type DesignSystemState =
  | { status: 'loading' }
  | { status: 'ready'; system: DesignSystem }
  | { status: 'error'; message: string };

const TIMEOUT_MS = 20_000;
const FRAME_WIDTH = 1440;
const FRAME_HEIGHT = 900;

interface ExtractMessage {
  type: string;
  system?: unknown;
  message?: unknown;
}

function isExtractMessage(value: unknown): value is ExtractMessage {
  return typeof value === 'object' && value !== null && typeof (value as ExtractMessage).type === 'string';
}

export function useDesignSystem(origin: string | null, route: string): DesignSystemState {
  const [state, setState] = useState<DesignSystemState>({ status: 'loading' });

  useEffect(() => {
    if (!origin) return;
    setState({ status: 'loading' });
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    Object.assign(frame.style, {
      position: 'fixed',
      left: '-20000px',
      top: '0',
      width: `${FRAME_WIDTH}px`,
      height: `${FRAME_HEIGHT}px`,
      border: '0',
      visibility: 'hidden',
    });

    const finish = (next: DesignSystemState) => {
      setState(next);
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      frame.remove();
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin || !isExtractMessage(event.data)) return;
      if (event.data.type === 'dittu:design-system' && isDesignSystem(event.data.system)) {
        finish({ status: 'ready', system: event.data.system });
      } else if (event.data.type === 'dittu:design-system-error') {
        finish({ status: 'error', message: String(event.data.message) });
      }
    };

    const timer = setTimeout(
      () => finish({ status: 'error', message: 'The page took too long to report its styles.' }),
      TIMEOUT_MS,
    );
    window.addEventListener('message', onMessage);
    frame.src = `${origin}${route}?dittu-extract`;
    document.body.append(frame);

    return () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      frame.remove();
    };
  }, [origin, route]);

  return origin ? state : { status: 'loading' };
}
