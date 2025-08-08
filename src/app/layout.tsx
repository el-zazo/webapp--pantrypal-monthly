import type {Metadata} from 'next';
import './globals.css';
import { AppShell } from '@/components/app-shell';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'رفيق المؤونة الشهري',
  description: 'تطبيق تذكير بمشتريات الطبخ الشهرية.',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><path d=%22M50 95C25 95 5 75 5 50C5 25 25 5 50 5c25 0 45 20 45 45 0 15-10 30-20 37.5-5 3.75-10 7.5-10 7.5s-5-3.75-10-7.5C40 75 50 60 50 50c0-10-10-15-15-15-5 0-10 5-10 10 0 5 5 10 10 10%22 fill=%22hsl(128,32%,74%)%22/></svg>',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AppShell>{children}</AppShell>
        <Toaster />
      </body>
    </html>
  );
}
