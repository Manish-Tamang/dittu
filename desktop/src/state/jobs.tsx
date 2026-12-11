import { type ReactNode, createContext, use, useCallback, useEffect, useMemo, useReducer } from 'react';
import { events, ipc } from '@/lib/ipc';
import { type LogLine, parseLogLine } from '@/lib/log';
import type { CloneOptions, FinishedEvent, Target } from '@/lib/types';
import { useLibrary } from './library';

export type JobStatus = 'running' | 'succeeded' | 'failed' | 'cancelled';

export interface Job {
  id: string;
  kind: 'clone' | 'verify';
  label: string;
  status: JobStatus;
  lines: LogLine[];
  startedAt: number;
  finishedAt?: number;
  outDir?: string;
  error?: string;
}

type Action =
  | { type: 'started'; job: Job }
  | { type: 'log'; jobId: string; line: LogLine }
  | { type: 'finished'; event: FinishedEvent };

type JobsState = Record<string, Job>;

function finish(job: Job, event: FinishedEvent): Job {
  const base = { ...job, status: event.status, finishedAt: Date.now() };
  if (event.status === 'succeeded') return { ...base, outDir: event.outDir };
  if (event.status === 'failed') return { ...base, error: event.error };
  return base;
}

function reducer(state: JobsState, action: Action): JobsState {
  switch (action.type) {
    case 'started':
      return { ...state, [action.job.id]: action.job };
    case 'log': {
      const job = state[action.jobId];
      return job ? { ...state, [job.id]: { ...job, lines: [...job.lines, action.line] } } : state;
    }
    case 'finished': {
      const job = state[action.event.jobId];
      return job ? { ...state, [job.id]: finish(job, action.event) } : state;
    }
  }
}

interface Jobs {
  jobs: Job[];
  running: Job[];
  get: (id: string) => Job | undefined;
  startClone: (options: CloneOptions) => Promise<string>;
  startVerify: (outDir: string, targets: Target[], label: string) => Promise<string>;
  cancel: (id: string) => Promise<void>;
}

const JobsContext = createContext<Jobs | null>(null);

export function JobsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {});
  const { refresh } = useLibrary();

  useEffect(() => {
    const subscriptions = [
      events.onLog(({ jobId, line }) => dispatch({ type: 'log', jobId, line: parseLogLine(line) })),
      events.onFinished((event) => {
        dispatch({ type: 'finished', event });
        if (event.status === 'succeeded') void refresh();
      }),
    ];
    return () => {
      for (const subscription of subscriptions) void subscription.then((unlisten) => unlisten());
    };
  }, [refresh]);

  const register = useCallback((id: string, kind: Job['kind'], label: string, outDir?: string) => {
    dispatch({ type: 'started', job: { id, kind, label, status: 'running', lines: [], startedAt: Date.now(), outDir } });
    return id;
  }, []);

  const startClone = useCallback(
    async (options: CloneOptions) => register(await ipc.startClone(options), 'clone', options.url),
    [register],
  );

  const startVerify = useCallback(
    async (outDir: string, targets: Target[], label: string) =>
      register(await ipc.startVerify(outDir, targets), 'verify', label, outDir),
    [register],
  );

  const cancel = useCallback((id: string) => ipc.cancelJob(id), []);

  const value = useMemo<Jobs>(() => {
    const jobs = Object.values(state).sort((a, b) => b.startedAt - a.startedAt);
    return {
      jobs,
      running: jobs.filter((job) => job.status === 'running'),
      get: (id) => state[id],
      startClone,
      startVerify,
      cancel,
    };
  }, [state, startClone, startVerify, cancel]);

  return <JobsContext value={value}>{children}</JobsContext>;
}

export function useJobs(): Jobs {
  const context = use(JobsContext);
  if (!context) throw new Error('useJobs must be used inside JobsProvider');
  return context;
}
