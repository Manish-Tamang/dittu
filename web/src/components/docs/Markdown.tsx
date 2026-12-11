import type { Root } from 'hast';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import type { Route } from 'next';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { CodeBlock } from './CodeBlock';

function Anchor({ href = '', ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/')) return <Link href={href as Route} {...props} />;
  if (href.startsWith('#')) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noreferrer" {...props} />;
}

export function Markdown({ tree }: { tree: Root }) {
  return (
    <div className="docs-prose">
      {toJsxRuntime(tree, { Fragment, jsx, jsxs, components: { a: Anchor, pre: CodeBlock } })}
    </div>
  );
}
