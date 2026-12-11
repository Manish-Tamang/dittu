import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/ui/JsonLd';
import { AUTHOR, SITE, SITE_URL } from '@/content/site';
import { sharedOpenGraph, sharedTwitter, websiteSchema } from '@/lib/seo';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  authors: [{ name: AUTHOR.name, url: AUTHOR.site }],
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  openGraph: sharedOpenGraph,
  twitter: sharedTwitter,
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@500,700&display=swap" />
        <JsonLd data={[websiteSchema()]} />
      </head>
      <body>{children}</body>
    </html>
  );
}
