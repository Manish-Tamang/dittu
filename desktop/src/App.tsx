import { Sidebar } from '@/components/layout/Sidebar';
import { JobsProvider } from '@/state/jobs';
import { LibraryProvider } from '@/state/library';
import { NavigationProvider, useNavigation } from '@/state/navigation';
import { CloneView } from '@/views/CloneView';
import { LibraryView } from '@/views/LibraryView';
import { NewCloneView } from '@/views/NewCloneView';
import { SettingsView } from '@/views/SettingsView';

function CurrentView() {
  const { view } = useNavigation();
  switch (view.name) {
    case 'library':
      return <LibraryView />;
    case 'new':
      return <NewCloneView jobId={view.jobId} />;
    case 'clone':
      return <CloneView key={view.outDir} outDir={view.outDir} />;
    case 'settings':
      return <SettingsView />;
  }
}

export function App() {
  return (
    <NavigationProvider>
      <LibraryProvider>
        <JobsProvider>
          <div className="flex h-full">
            <Sidebar />
            <main className="min-w-0 flex-1 overflow-y-auto">
              <CurrentView />
            </main>
          </div>
        </JobsProvider>
      </LibraryProvider>
    </NavigationProvider>
  );
}
