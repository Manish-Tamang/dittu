# dittu website

The landing page, showcase and docs for [dittu](https://github.com/Manish-Tamang/dittu), built with Next.js (App Router), TypeScript and Tailwind CSS.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm typecheck
```

## Layout

```
src/
  app/                 routes (home, showcase, docs, llms.txt, sitemap, robots)
  components/
    ui/                buttons, headings, sections, copy controls, icons
    layout/            nav, footer, logo, page shell
    home/              one component per home page section
    showcase/          showcase cards and design-system panels
    docs/              docs header, sidebar, search, markdown, table of contents
    logos/             brand logos as React components
  content/             site copy and the generated showcase.json
  hooks/               client hooks
  lib/                 data access: docs, GitHub, showcase, SEO
scripts/               showcase generator
```

## Docs

`/docs` renders the markdown in the repo's [`docs/`](https://github.com/Manish-Tamang/dittu/tree/main/docs) folder from GitHub (`main`), revalidated every 10 minutes. If GitHub can't be reached, the local `../docs` folder is used. Sidebar order lives in `src/content/site.ts`; unlisted docs go last.

Every doc is also served as markdown at `/docs/<slug>.md`, with `/llms.txt` and `/llms-full.txt` for agents.

Anonymous GitHub API calls are limited to 60 an hour. Pass a token to raise that:

```bash
GITHUB_TOKEN=$(gh auth token) pnpm dev
```

## Showcase

`/showcase` lists sites cloned with dittu and the design system measured from each. Regenerate it from clone folders (run from the repo root, after `dittu clone`):

```bash
node web/scripts/showcase.ts dittu-out/<site> [more clone dirs…]
```

This writes `src/content/showcase.json` and the screenshots in `public/showcase/`. The JSON is validated with zod when the site builds.

## Environment

| Variable       | Purpose                                                  |
| -------------- | -------------------------------------------------------- |
| `SITE_URL`     | Public URL, default `https://dittu.manishtamang.com`      |
| `GITHUB_TOKEN` | Raises the GitHub API limit for docs, stars and releases |
