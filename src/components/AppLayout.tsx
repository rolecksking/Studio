import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { Header } from '@/components/Header';
import { Nav } from '@/components/Nav';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-svh bg-background">
        <Sidebar variant="inset" collapsible="icon" side="left">
          <Nav />
        </Sidebar>
        <SidebarInset>
          <Header />
          <main className="flex-1 animate-in fade-in-50 duration-300 p-4 md:p-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
