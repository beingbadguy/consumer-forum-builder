'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { LogoutConfirmDialog } from '@/app/components/auth/LogoutConfirmDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Shield,
  LayoutDashboard,
  Users,
  FolderOpen,
  FileCheck2,
  Activity,
  LogOut,
  X,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/users', label: 'Citizens', icon: Users },
  { href: '/admin/cases', label: 'Complaints', icon: FolderOpen },
  { href: '/admin/documents', label: 'Documents', icon: FileCheck2 },
  { href: '/admin/activity', label: 'Activity', icon: Activity },
];

function getSectionLabel(pathname: string): string {
  if (pathname === '/admin') return 'Overview';
  if (pathname.startsWith('/admin/users')) return 'Citizens';
  if (pathname.startsWith('/admin/cases/')) return 'Complaint Details';
  if (pathname.startsWith('/admin/cases')) return 'Complaints';
  if (pathname.startsWith('/admin/documents')) return 'Documents';
  if (pathname.startsWith('/admin/activity')) return 'Activity';
  return 'Console';
}

function AdminSidebarInner({
  user,
  pathname,
  onSignOutClick,
}: {
  user: { name: string; email: string };
  pathname: string;
  onSignOutClick: () => void;
}) {
  const { open, setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/admin"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-[#064E3B] flex items-center justify-center text-white shrink-0">
            <Shield size={17} />
          </div>
          {open && (
            <div className="min-w-0 transition-opacity duration-150">
              <span className="font-bold text-sm text-[#141413] block tracking-tight truncate">
                Consumer Mitra
              </span>
              <span className="text-[11px] font-medium text-[#065F46] block truncate">
                Admin Console
              </span>
            </div>
          )}
        </Link>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setOpenMobile(false)}
          aria-label="Close navigation menu"
          className="md:hidden h-9 w-9 rounded-xl text-[#57534E]"
        >
          <X size={18} />
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} onClick={() => setOpenMobile(false)}>
                    <SidebarMenuButton isActive={isActive} tooltip={item.label}>
                      <Icon size={17} className="shrink-0" />
                      {open && <span className="truncate">{item.label}</span>}
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {open && (
          <div className="px-3 py-2.5 bg-[#FAFAF8] rounded-xl border border-[#E7E5E4]">
            <p className="text-xs font-semibold text-[#141413] truncate">{user.name}</p>
            <p className="text-[11px] text-[#78716C] truncate">{user.email}</p>
          </div>
        )}

        <Button
          type="button"
          variant="destructive"
          onClick={onSignOutClick}
          title={!open ? 'Sign Out' : undefined}
          className="w-full min-h-[42px] rounded-xl text-xs font-semibold"
        >
          <LogOut size={15} className="shrink-0" />
          {open && <span>Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const isLoginRoute = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginRoute || isLoading) return;
    if (!user || user.role !== 'admin') {
      router.push('/admin/login');
    }
  }, [user, isLoading, isLoginRoute, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] text-sm text-[#57534E]">
        <div className="flex flex-col items-center gap-3">
          <span className="w-6 h-6 border-2 border-[#064E3B] border-t-transparent rounded-full animate-spin" />
          <p>Loading admin workspace...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  const sectionLabel = getSectionLabel(pathname);

  return (
    <SidebarProvider>
      <AdminSidebarInner
        user={user}
        pathname={pathname}
        onSignOutClick={() => setLogoutDialogOpen(true)}
      />

      <SidebarInset>
        {/* Upper Navigation Header */}
        <header className="sticky top-0 z-30 h-14 bg-[#FAFAF8]/90 backdrop-blur-md border-b border-[#E7E5E4] px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <div className="h-4 w-px bg-[#E7E5E4] hidden sm:block" />
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <Link
                href="/admin"
                className="text-[#78716C] hover:text-[#141413] transition-colors hidden sm:inline whitespace-nowrap"
              >
                Admin
              </Link>
              <ChevronRight size={14} className="text-[#A8A29E] hidden sm:inline shrink-0" />
              <span className="font-semibold text-[#141413] truncate">{sectionLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/court/dashboard" className="hidden sm:block">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-lg text-xs font-medium border-[#E7E5E4] bg-white hover:bg-[#F5F5F4]"
              >
                <span>Citizen Portal</span>
                <ExternalLink size={12} />
              </Button>
            </Link>

            <Badge
              variant="secondary"
              className="hidden md:inline-flex rounded-lg px-2.5 py-1 text-xs font-medium bg-white border-[#E7E5E4] text-[#141413]"
            >
              {user.name}
            </Badge>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setLogoutDialogOpen(true)}
              className="h-8 rounded-lg text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 transition-opacity duration-200 ease-out motion-reduce:transition-none">
          {children}
        </main>
      </SidebarInset>

      <LogoutConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        onConfirm={logout}
      />
    </SidebarProvider>
  );
}
