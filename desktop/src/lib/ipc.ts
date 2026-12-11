import { convertFileSrc, invoke } from '@tauri-apps/api/core';
import { type UnlistenFn, listen } from '@tauri-apps/api/event';
import type { CloneEntry, CloneOptions, FinishedEvent, LogEvent, Settings, Target } from './types';

export const ipc = {
  getSettings: () => invoke<Settings>('get_settings'),
  saveSettings: (settings: Settings) => invoke<void>('save_settings', { settings }),
  runDoctor: () => invoke<string>('run_doctor'),
  listClones: () => invoke<CloneEntry[]>('list_clones'),
  readClone: (outDir: string) => invoke<CloneEntry>('read_clone', { outDir }),
  importClone: (outDir: string) => invoke<CloneEntry>('import_clone', { outDir }),
  removeClone: (outDir: string) => invoke<void>('remove_clone', { outDir }),
  startClone: (options: CloneOptions) => invoke<string>('start_clone', { options }),
  startVerify: (outDir: string, targets: Target[]) => invoke<string>('start_verify', { outDir, targets }),
  cancelJob: (jobId: string) => invoke<void>('cancel_job', { jobId }),
  previewOrigin: (outDir: string) => invoke<string>('preview_origin', { outDir }),
};

export const events = {
  onLog: (handler: (event: LogEvent) => void): Promise<UnlistenFn> =>
    listen<LogEvent>('job:log', (e) => handler(e.payload)),
  onFinished: (handler: (event: FinishedEvent) => void): Promise<UnlistenFn> =>
    listen<FinishedEvent>('job:finished', (e) => handler(e.payload)),
};

export function fileUrl(path: string | null): string | undefined {
  return path ? convertFileSrc(path) : undefined;
}

export function errorMessage(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return 'Something went wrong';
}
