
import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/toaster';
import { AppSidebar } from '@/components/app-sidebar';
import { AuthProvider } from '@/hooks/use-auth';
import { UserProvider } from '@/hooks/use-users.tsx';
import { StockLogProvider } from '@/hooks/use-stock-log';
import { ProductsProvider } from '@/hooks/use-products.tsx';
import { SalesProvider } from '@/hooks/use-sales.tsx';

export const metadata: Metadata = {
  title: 'SHELFMASTERS',
  description: 'A modern POS system with AI-powered suggestions.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <UserProvider>
          <AuthProvider>
            <StockLogProvider>
              <ProductsProvider>
                <SalesProvider>
                  <SidebarProvider>
                      <AppSidebar />
                      <SidebarInset>
                        <div className="p-4 sm:p-6 lg:p-8 h-full">
                          {children}
                        </div>
                      </SidebarInset>
                  </SidebarProvider>
                </SalesProvider>
              </ProductsProvider>
            </StockLogProvider>
          </AuthProvider>
        </UserProvider>
        <Toaster />
      </body>
    </html>
  );
}
