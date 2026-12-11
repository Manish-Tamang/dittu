import { open } from '@tauri-apps/plugin-dialog';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Field, TextInput } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { errorMessage, ipc } from '@/lib/ipc';
import type { Settings } from '@/lib/types';

type SaveState = 'idle' | 'saving' | 'saved';

function Notice({ tone, children }: { tone: 'error' | 'ok'; children: string }) {
  const className = tone === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700';
  return <p className={`rounded-xl px-4 py-3 text-sm ${className}`}>{children}</p>;
}

export function SettingsView() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [doctor, setDoctor] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    ipc.getSettings().then(setSettings, (cause: unknown) => setError(errorMessage(cause)));
  }, []);

  if (!settings) return <div className="p-8">{error ? <Notice tone="error">{error}</Notice> : <Spinner />}</div>;

  const update = (patch: Partial<Settings>) => {
    setSettings({ ...settings, ...patch });
    setSaveState('idle');
  };

  const save = async () => {
    setSaveState('saving');
    try {
      await ipc.saveSettings(settings);
      setError(null);
      setSaveState('saved');
    } catch (cause) {
      setError(errorMessage(cause));
      setSaveState('idle');
    }
  };

  const pickWorkspace = async () => {
    const folder = await open({ directory: true, defaultPath: settings.workspace, title: 'Where should clones be saved?' });
    if (typeof folder === 'string') update({ workspace: folder });
  };

  const runDoctor = async () => {
    setChecking(true);
    try {
      setDoctor(await ipc.runDoctor());
    } catch (cause) {
      setDoctor(errorMessage(cause));
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-3xl p-8">
      <PageHeader title="Settings" description="How the app runs dittu and where clones are saved." />
      <div className="mt-8 space-y-6">
        <Field
          label="dittu command"
          hint={
            <>
              Runs with <code className="font-mono">mcp</code> or <code className="font-mono">doctor</code> appended. Needs Node.js
              20.11+. For a local checkout use <code className="font-mono">node C:\path\to\dittu\scripts\dittu.mjs</code>.
            </>
          }
        >
          <TextInput value={settings.command} spellCheck={false} onChange={(event) => update({ command: event.target.value })} className="font-mono" />
        </Field>
        <Field label="Clone folder" hint="New clones go into a subfolder named after the site.">
          <div className="flex gap-2">
            <TextInput value={settings.workspace} spellCheck={false} onChange={(event) => update({ workspace: event.target.value })} />
            <Button onClick={() => void pickWorkspace()}>
              <Icon name="folder" />
              Browse
            </Button>
          </div>
        </Field>
        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={() => void save()} disabled={saveState === 'saving'}>
            {saveState === 'saving' ? <Spinner /> : <Icon name="check" />}
            Save
          </Button>
          {saveState === 'saved' && <span className="text-sm text-emerald-700">Saved</span>}
        </div>
        {error && <Notice tone="error">{error}</Notice>}
      </div>

      <section className="mt-12 border-t border-line pt-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink">Doctor</h2>
            <p className="text-sm text-muted">Checks Node.js, Chromium and build tooling with the saved command.</p>
          </div>
          <Button onClick={() => void runDoctor()} disabled={checking}>
            {checking ? <Spinner /> : <Icon name="refresh" />}
            Run doctor
          </Button>
        </div>
        {doctor !== null && (
          <pre className="mt-4 max-h-80 overflow-auto rounded-2xl bg-neutral-950 p-4 font-mono text-xs/5 text-neutral-300">{doctor}</pre>
        )}
      </section>
    </div>
  );
}
