import type { NextConfig } from 'next';

const config: NextConfig = {
  typedRoutes: true,
  async rewrites() {
    return [{ source: '/docs/:slug([\\w-]+)\\.md', destination: '/docs-md/:slug' }];
  },
};

export default config;
