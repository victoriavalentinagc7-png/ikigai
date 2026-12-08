import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MobileShell } from '@/components/layout/MobileShell';
import { PwaRegister } from '@/components/layout/PwaRegister';

export const metadata: Metadata = {
  title: 'IKIGAI | K-Pop Dance Crew — Maturín, Monagas',
  description:
    'PWA oficial del grupo de baile K-pop IKIGAI en Maturín, estado Monagas, Venezuela. Conoce a nuestras 5 integrantes, agenda shows, clases o audiciona.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'IKIGAI',
  },
  icons: {
    icon: '/icons/icon-192.svg',
    apple: '/icons/icon-192.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#1B263B',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <PwaRegister />
        <MobileShell>{children}</MobileShell>
      </body>
    </html>
  );
}
