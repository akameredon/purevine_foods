import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Package, ClipboardList, Wallet, Users, Settings, LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const supplierNav: NavItem[] = [
  { name: "Dashboard", href: "/supplier", icon: LayoutDashboard },
];

const agentNav: NavItem[] = [
  { name: "Dashboard", href: "/agent", icon: LayoutDashboard },
];

const aggregatorNav: NavItem[] = [
  { name: "Dashboard", href: "/aggregator", icon: LayoutDashboard },
];

const adminNav: NavItem[] = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  let navItems: NavItem[] = [];
  if (user?.role === "supplier") navItems = supplierNav;
  if (user?.role === "agent") navItems = agentNav;
  if (user?.role === "aggregator") navItems = aggregatorNav;
  if (user?.role === "admin") navItems = adminNav;

  const NavLinks = () => (
    <>
      <div className="px-4 py-6">
        <h1 className="text-2xl font-serif font-bold text-primary tracking-tight">Purevine</h1>
      </div>
      <nav className="flex-1 px-2 space-y-1">
        {navItems.map((item) => {
          const active = location === item.href;
          return (
            <Link key={item.name} href={item.href} className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`}>
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center mb-4 px-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.fullName}</p>
            <p className="text-xs text-sidebar-foreground/70 truncate capitalize">{user?.role}</p>
          </div>
        </div>
        <Button variant="outline" className="w-full justify-start text-sidebar-foreground border-sidebar-border hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" onClick={() => logout()} data-testid="button-logout">
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 bg-sidebar border-r border-sidebar-border">
          <NavLinks />
        </div>
      </div>

      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-sidebar border-b border-sidebar-border">
          <h1 className="text-xl font-serif font-bold text-primary">Purevine</h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-sidebar-foreground">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border flex flex-col">
              <NavLinks />
            </SheetContent>
          </Sheet>
        </div>

        {/* Main Content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
