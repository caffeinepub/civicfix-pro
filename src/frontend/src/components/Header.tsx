import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { MapPin, List, Plus, User, LogIn, LogOut, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';

type AppView = 'recent' | 'map' | 'submit' | 'my-reports';

interface HeaderProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
}

export function Header({ currentView, onViewChange }: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      onViewChange('recent');
      toast.success('Logged out successfully');
    } else {
      try {
        await login();
        toast.success('Logged in successfully');
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        } else {
          toast.error('Login failed. Please try again.');
        }
      }
    }
  };

  const handleViewChange = (view: AppView) => {
    if ((view === 'submit' || view === 'my-reports') && !isAuthenticated) {
      toast.error('Please sign in to access this feature');
      return;
    }
    onViewChange(view);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">CivicFix</h1>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={currentView === 'recent' ? 'default' : 'ghost'}
              onClick={() => handleViewChange('recent')}
              size="sm"
            >
              <List className="w-4 h-4 mr-2" />
              Recent Issues
            </Button>
            <Button
              variant={currentView === 'map' ? 'default' : 'ghost'}
              onClick={() => handleViewChange('map')}
              size="sm"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Map
            </Button>
            <Button
              variant={currentView === 'submit' ? 'default' : 'ghost'}
              onClick={() => handleViewChange('submit')}
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Submit Issue
            </Button>
            {isAuthenticated && (
              <Button
                variant={currentView === 'my-reports' ? 'default' : 'ghost'}
                onClick={() => handleViewChange('my-reports')}
                size="sm"
              >
                <User className="w-4 h-4 mr-2" />
                My Reports
              </Button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            <Button
              onClick={handleAuth}
              disabled={isLoggingIn}
              variant={isAuthenticated ? 'outline' : 'default'}
              size="sm"
            >
              {isLoggingIn ? (
                'Signing in...'
              ) : isAuthenticated ? (
                <>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Mobile navigation */}
        <nav className="md:hidden flex items-center gap-2 mt-4 overflow-x-auto pb-2">
          <Button
            variant={currentView === 'recent' ? 'default' : 'outline'}
            onClick={() => handleViewChange('recent')}
            size="sm"
          >
            <List className="w-4 h-4 mr-2" />
            Recent
          </Button>
          <Button
            variant={currentView === 'map' ? 'default' : 'outline'}
            onClick={() => handleViewChange('map')}
            size="sm"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Map
          </Button>
          <Button
            variant={currentView === 'submit' ? 'default' : 'outline'}
            onClick={() => handleViewChange('submit')}
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Submit
          </Button>
          {isAuthenticated && (
            <Button
              variant={currentView === 'my-reports' ? 'default' : 'outline'}
              onClick={() => handleViewChange('my-reports')}
              size="sm"
            >
              <User className="w-4 h-4 mr-2" />
              My Reports
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
