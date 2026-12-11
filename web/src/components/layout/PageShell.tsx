import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Nav } from './Nav';

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
