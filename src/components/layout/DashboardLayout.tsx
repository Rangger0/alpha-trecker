import { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  /** Kept for compatibility with existing pages; no longer has any effect. */
  disableMonochrome?: boolean;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 1024;
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };
  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const docked = isDesktop && sidebarOpen;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden lg:flex-row" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <Sidebar
        open={sidebarOpen}
        onClose={closeSidebar}
        isDesktop={isDesktop}
        docked={docked}
      />

      <TopBar
        onToggleSidebar={toggleSidebar}
      />

      <main className="w-full min-w-0 overflow-hidden pt-14 sm:pt-[60px] lg:w-auto lg:flex-1 lg:pt-16">
        <div className="relative z-[1] h-[calc(100dvh-76px)] w-full px-2 pb-2 pt-2 sm:px-3 sm:pb-3 sm:pt-3 lg:px-4 lg:pb-4 lg:pt-4">
          <div className="card glossy h-full overflow-hidden">
            <div
              data-dashboard-scroll="true"
              className="h-full overflow-y-auto overflow-x-hidden overscroll-contain p-3.5 sm:p-4 lg:p-5"
            >
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
