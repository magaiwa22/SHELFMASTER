
"use client";

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutGrid, Package, FileText, ShoppingCart, Users, LogOut, Shield, User as UserIcon, History } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Button } from './ui/button';
import { useAuth } from '@/hooks/use-auth';
import { LowStockNotification } from './notifications/low-stock-widget';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';


export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  if (pathname === '/login') {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/login');
  }

  const generalMenuItems = [
    {
      href: '/',
      label: 'Point of Sale',
      icon: LayoutGrid,
      role: ['cashier', 'admin']
    },
    {
      href: '/products',
      label: 'Products',
      icon: Package,
      role: ['cashier', 'admin']
    },
    {
      href: '/reports',
      label: 'Sales Reports',
      icon: FileText,
      role: ['cashier', 'admin']
    },
  ];

  const adminMenuItems = [
    {
        href: '/admin',
        label: 'Dashboard',
        icon: Shield,
        role: ['admin']
    },
    {
        href: '/admin/users',
        label: 'Users',
        icon: Users,
        role: ['admin']
    },
    {
        href: '/reports/stock',
        label: 'Stock Reports',
        icon: History,
        role: ['admin']
    }
  ]

  const menuItems = user?.role === 'admin' ? [...generalMenuItems, ...adminMenuItems] : generalMenuItems;

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="border-r border-sidebar-border"
    >
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="p-1.5 bg-primary rounded-lg">
            <ShoppingCart className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            SHELFMASTERS
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.filter(item => user && item.role.includes(user.role)).map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 p-2">
            <LowStockNotification />
        </div>
        <SidebarSeparator />
        <div className="flex items-center gap-3 p-2">
            <Avatar className="h-9 w-9">
              <AvatarImage src={`https://avatar.vercel.sh/${user?.username}.png`} alt={user?.username} />
              <AvatarFallback>{user?.username?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold text-sidebar-foreground">{user?.username}</span>
              <span className="text-xs text-sidebar-foreground/70">{user?.role}</span>
            </div>
            <div className="ml-auto flex items-center gap-1 group-data-[collapsible=icon]:hidden">
              <Button asChild variant="ghost" size="icon" className="h-8 w-8 text-sidebar-foreground/70">
                <Link href="/profile">
                  <UserIcon className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-sidebar-foreground/70" onClick={handleLogout}>
                  <LogOut className="h-5 w-5" />
              </Button>
            </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
