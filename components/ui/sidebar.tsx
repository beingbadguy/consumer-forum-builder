'use client';

import * as React from 'react';
import { PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/button';

interface SidebarContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  toggleSidebar: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return ctx;
}

interface SidebarProviderProps {
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function SidebarProvider({ defaultOpen = true, children }: SidebarProviderProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [openMobile, setOpenMobile] = React.useState(false);

  const toggleSidebar = React.useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setOpenMobile((prev) => !prev);
    } else {
      setOpen((prev) => !prev);
    }
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key === 'Escape') {
        setOpenMobile(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  return (
    <SidebarContext.Provider
      value={{ open, setOpen, openMobile, setOpenMobile, toggleSidebar }}
    >
      <div className="min-h-screen w-full flex bg-[#FAFAF8] text-[#141413]">
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

export function Sidebar({ className, children, ...props }: SidebarProps) {
  const { open, openMobile, setOpenMobile } = useSidebar();

  return (
    <>
      {/* Mobile Slide-Over Sheet */}
      <div
        className={cn(
          'md:hidden fixed inset-0 z-50 transition-opacity duration-200 ease-out motion-reduce:transition-none',
          openMobile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        aria-hidden={!openMobile}
      >
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          onClick={() => setOpenMobile(false)}
        />
        <aside
          className={cn(
            'relative z-10 h-full w-72 max-w-[85vw] bg-white border-r border-[#E7E5E4] flex flex-col shadow-2xl transition-transform duration-200 ease-out motion-reduce:transition-none',
            openMobile ? 'translate-x-0' : '-translate-x-full',
            className
          )}
          {...props}
        >
          {children}
        </aside>
      </div>

      {/* Desktop Collapsible Sidebar */}
      <aside
        data-state={open ? 'expanded' : 'collapsed'}
        className={cn(
          'hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen shrink-0 bg-white border-r border-[#E7E5E4] overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none',
          open ? 'md:w-64' : 'md:w-[72px]',
          className
        )}
        {...props}
      >
        {children}
      </aside>
    </>
  );
}

export function SidebarHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('p-4 border-b border-[#E7E5E4] flex items-center justify-between', className)}
      {...props}
    />
  );
}

export function SidebarContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex-1 overflow-y-auto px-3 py-4 space-y-4', className)}
      {...props}
    />
  );
}

export function SidebarFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('p-3 border-t border-[#E7E5E4] space-y-2', className)}
      {...props}
    />
  );
}

export function SidebarGroup({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('space-y-1', className)} {...props} />;
}

export function SidebarGroupLabel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { open } = useSidebar();
  return (
    <div
      className={cn(
        'px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#78716C] transition-opacity duration-150 motion-reduce:transition-none',
        !open && 'md:opacity-0 md:h-0 md:py-0 md:overflow-hidden',
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenu({
  className,
  ...props
}: React.HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('space-y-1', className)} {...props} />;
}

export function SidebarMenuItem({
  className,
  ...props
}: React.HTMLAttributes<HTMLLIElement>) {
  return <li className={cn('list-none', className)} {...props} />;
}

interface SidebarMenuButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  isActive?: boolean;
  tooltip?: string;
}

export function SidebarMenuButton({
  className,
  isActive = false,
  tooltip,
  children,
  ...props
}: SidebarMenuButtonProps) {
  const { open } = useSidebar();
  return (
    <div
      title={!open ? tooltip : undefined}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-all duration-150 ease-out motion-reduce:transition-none cursor-pointer',
        isActive
          ? 'bg-[#064E3B] text-white shadow-xs'
          : 'text-[#57534E] hover:bg-[#F5F5F4] hover:text-[#141413]',
        !open && 'md:justify-center md:px-0',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SidebarTrigger({ className, ...props }: ButtonProps) {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-label="Toggle navigation sidebar"
      className={cn(
        'h-9 w-9 rounded-xl text-[#57534E] hover:text-[#141413] hover:bg-[#F5F5F4]',
        className
      )}
      {...props}
    >
      <PanelLeft size={18} />
    </Button>
  );
}

export function SidebarInset({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex-1 min-w-0 flex flex-col bg-[#FAFAF8]', className)}
      {...props}
    />
  );
}
