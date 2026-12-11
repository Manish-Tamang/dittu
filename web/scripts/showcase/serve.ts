import { existsSync, readFileSync } from 'node:fs';
import { type Server, createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

export interface PreviewServer {
  origin: string;
  close: () => void;
}

function resolveFile(dir: string, urlPath: string): string | undefined {
  const candidates = [join(dir, 'preview', urlPath, 'index.html'), join(dir, 'preview', urlPath), join(dir, urlPath)];
  return candidates.find((file) => file.startsWith(dir) && !file.endsWith('/') && existsSync(file));
}

export function servePreview(dir: string): Promise<PreviewServer> {
  const server: Server = createServer((req, res) => {
    const file = resolveFile(dir, decodeURIComponent(new URL(req.url ?? '/', 'http://local').pathname));
    if (!file) {
      res.writeHead(404).end();
      return;
    }
    try {
      const body = readFileSync(file);
      res.writeHead(200, { 'content-type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      resolve({ origin: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}
