import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { Header } from './components/Header';
import { RecentIssuesView } from './components/RecentIssuesView';
import { MapView } from './components/MapView';
import { SubmitIssueView } from './components/SubmitIssueView';
import { MyReportsView } from './components/MyReportsView';
import { ProfileSetupDialog } from './components/ProfileSetupDialog';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { Heart } from 'lucide-react';

const queryClient = new QueryClient();

type AppView = 'recent' | 'map' | 'submit' | 'my-reports';

function AppContent() {
  const [view, setView] = useState<AppView>('recent');
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header currentView={view} onViewChange={setView} />
      
      <main className="flex-1 pb-8">
        {view === 'recent' && <RecentIssuesView />}
        {view === 'map' && <MapView />}
        {view === 'submit' && <SubmitIssueView onSuccess={() => setView('my-reports')} />}
        {view === 'my-reports' && <MyReportsView />}
      </main>

      <footer className="py-6 px-4 border-t bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            Built with <Heart className="w-4 h-4 text-destructive fill-destructive" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined' ? window.location.hostname : 'civicfix'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
          <p className="mt-2">© {new Date().getFullYear()} CivicFix</p>
        </div>
      </footer>

      {showProfileSetup && <ProfileSetupDialog />}
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <AppContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
