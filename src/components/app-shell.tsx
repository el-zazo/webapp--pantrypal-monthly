
'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Package, History, Leaf, Folder, Tag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TopNavbar } from './top-navbar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'قائمة جديدة', icon: Package },
    { href: '/history', label: 'القوائم المحفوظة', icon: History },
    { href: '/categories', label: 'إدارة الفئات', icon: Folder },
    { href: '/items', label: 'إدارة العناصر', icon: Tag },
  ];

  const currentPageTitle = navItems.find(item => {
    if (item.href === '/') return pathname === '/';
    return pathname.startsWith(item.href);
  })?.label || 'رفيق المؤونة';

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex min-h-screen">
        <Sidebar side="right">
          <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
              <Button variant="ghost" size="icon" className="shrink-0">
                <Leaf className="h-6 w-6 text-primary" />
              </Button>
              <div className="flex flex-col">
                <h1 className="font-headline text-lg font-bold text-foreground">
                  رفيق المؤونة
                </h1>
                <p className="text-xs text-muted-foreground">شهري</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href}>
                    <SidebarMenuButton
                      isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')}
                      tooltip={{content: item.label, side: 'left'}}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <TopNavbar pageTitle={currentPageTitle} />
          {children}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
