import { authApi } from '@/api/auth.api';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import {
  BriefcaseIcon,
  ChevronRightIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SettingsIcon,
  UserIcon,
  XIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { toast } from 'sonner';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboardIcon },
  { to: '/resumes', label: 'Resumes', icon: FileTextIcon },
  { to: '/projects', label: 'Projects', icon: BriefcaseIcon },
  { to: '/profile', label: 'Profile', icon: UserIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
] as const;

interface AppSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

function AppSidebar({ isSidebarOpen, setIsSidebarOpen }: AppSidebarProps) {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await authApi.logout();
      clearAuth();
      navigate('/auth/login');
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Failed to log out. Please try again.');
    }
  };

  return (
    <>
      {isSidebarOpen && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" />}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-90 flex w-64 flex-col border-r border-border bg-card',
          'transition-transform duration-200 ease-in-out',
          'lg:static lg:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-border">
          <Link to="/dashboard" className="text-xl font-bold text-primary">
            ResumeAI
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-muted-foreground hover:text-foreground"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setIsSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium',
                  'transition-colors group',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn('h-4 w-4 flex-shrink-0', isActive && 'text-primary')} />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRightIcon className="h-3 w-3 text-primary" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="border-t border-border p-4">
          <div className="mb-3 flex items-center gap-3 px-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {user?.firstName?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="truncate text-xs text-muted-foreground capitalize">{user?.plan} plan</p>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm',
              'text-muted-foreground hover:bg-accent hover:text-foreground transition-colors',
            )}
          >
            <LogOutIcon className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;
