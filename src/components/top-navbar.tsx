import { SidebarTrigger } from '@/components/ui/sidebar';

interface TopNavbarProps {
  pageTitle: string;
}

export function TopNavbar({ pageTitle }: TopNavbarProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <h1 className="font-headline text-xl font-bold text-foreground">
            {pageTitle}
        </h1>
      </div>
    </header>
  );
}
