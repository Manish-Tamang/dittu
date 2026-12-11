export type LogLevel = 'step' | 'ok' | 'warn' | 'error' | 'info' | 'plain';

export interface LogLine {
  level: LogLevel;
  text: string;
}

const PREFIXES: readonly [string, LogLevel][] = [
  ['›', 'step'],
  ['✓', 'ok'],
  ['!', 'warn'],
  ['✗', 'error'],
];

const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

export function parseLogLine(raw: string): LogLine {
  const line = raw.replace(ANSI, '');
  for (const [prefix, level] of PREFIXES) {
    if (line.startsWith(`${prefix} `)) return { level, text: line.slice(prefix.length + 1) };
  }
  if (/^npm (warn|error)/i.test(line)) return { level: 'warn', text: line };
  return { level: line.startsWith('  ') ? 'info' : 'plain', text: line.trim() };
}
