import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { PwaRegister } from '@/components/providers/PwaRegister';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

// Sets the .dark class before first paint to avoid a light/dark flash.
const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export const metadata: Metadata = {
  title: 'Rentro - Modern Tenant Management System',
  description: 'Production-ready mobile-first tenant management platform for property owners and tenants.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Rentro',
  },
};

export const viewport: Viewport = {
  themeColor: '#10b981',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-50 dark:bg-slate-950">
      <body className={`${inter.className} h-full antialiased text-slate-900 dark:text-slate-100`}>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <QueryProvider>
          <AuthProvider>
            <ThemeProvider>
              {children}
              <PwaRegister />
              <Toaster richColors position="top-center" />
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
