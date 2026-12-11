import type { ComponentType } from 'react';
import { ClaudeCodeLogo, CodexLogo, CursorLogo, GeminiCliLogo, type LogoProps } from '@/components/logos';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { Code } from '@/components/ui/InlineCode';
import { Section } from '@/components/ui/Section';
import { clones } from '@/lib/showcase';
import { FeatureCard } from './FeatureCard';

const PASS_SCORE = 95;
const TABLE_ROWS = 5;

const AGENTS: readonly { name: string; Logo: ComponentType<LogoProps> }[] = [
  { name: 'Claude Code', Logo: ClaudeCodeLogo },
  { name: 'Cursor', Logo: CursorLogo },
  { name: 'Gemini CLI', Logo: GeminiCliLogo },
  { name: 'Codex', Logo: CodexLogo },
];

function AgentList() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-6">
      {AGENTS.map(({ name, Logo }) => (
        <div
          key={name}
          className="flex items-center gap-3 rounded-xl bg-white/80 px-4 py-2.5 text-[0.9375rem] font-medium text-ink shadow-sm ring-1 ring-white backdrop-blur"
        >
          <Logo className="size-5 shrink-0" />
          {name}
          <Icon name="check" className="ml-auto size-4 text-emerald-600" />
        </div>
      ))}
    </div>
  );
}

function ChatCard() {
  return (
    <div className="flex h-full items-center p-6">
      <div className="w-full rounded-xl bg-white p-4 text-[0.8125rem] shadow-lg ring-1 ring-black/5">
        <p className="text-xs text-neutral-400">You</p>
        <p className="mt-1 text-ink">Clone https://gole.codes into Next.js and make the pricing cards a component.</p>
        <div className="mt-4 space-y-1.5 border-t border-neutral-100 pt-3 font-mono text-xs text-neutral-500">
          <p>
            → clone_website <span className="text-emerald-600">✓</span>
          </p>
          <p>→ refactor 3 components</p>
          <p>
            → verify_clone <span className="text-emerald-600">99.95%</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function ScoreTable() {
  return (
    <div className="flex h-full items-center py-6 pl-6">
      <table className="w-full rounded-l-xl bg-white text-left font-mono text-xs shadow-lg ring-1 ring-black/5">
        <thead className="text-neutral-400">
          <tr>
            <th className="px-4 py-2.5 font-normal">Site</th>
            <th className="px-2 py-2.5 font-normal">Score</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {clones.slice(0, TABLE_ROWS).map((clone) => {
            const passed = (clone.scores.desktop ?? 0) >= PASS_SCORE;
            return (
              <tr key={clone.slug} className="border-t border-neutral-100">
                <td className="max-w-36 truncate px-4 py-2.5 text-ink">{clone.host}</td>
                <td className="px-2 py-2.5 text-ink/80">{clone.scores.desktop?.toFixed(2)}</td>
                <td className={passed ? 'pr-4 text-right text-emerald-600' : 'pr-4 text-right text-red-500'}>{passed ? '✓' : '✕'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Agents() {
  return (
    <>
      <Section id="agents">
        <Heading label="For coding agents" href="/docs/mcp" title="Works where your agent works.">
          One CLI, one MCP server and skills for Claude Code, Cursor, Gemini CLI and Codex.
          <br className="hidden sm:block" /> Your agent clones, refactors, then re-verifies that nothing visual changed.
        </Heading>
      </Section>
      <Section flush>
        <div className="grid gap-6 md:grid-cols-3">
          <FeatureCard
            mesh="mesh-lime"
            title="Set up once"
            description={
              <>
                <Code>dittu setup</Code> registers the MCP server and installs the skills for every agent it finds.
              </>
            }
          >
            <AgentList />
          </FeatureCard>
          <FeatureCard
            mesh="mesh-sky"
            title="Ask in plain words"
            description="The agent calls the tools, edits the code and proves the page still matches."
          >
            <ChatCard />
          </FeatureCard>
          <FeatureCard
            mesh="mesh-mint"
            title="A score for every change"
            description={
              <>
                Re-run <Code>verify_clone</Code> after each refactor, so a drop shows up at once.
              </>
            }
          >
            <ScoreTable />
          </FeatureCard>
        </div>
      </Section>
    </>
  );
}
