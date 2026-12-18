import './globals.css';
import InstallPrompt from '@/components/InstallPrompt';
export const metadata = { title: 'SafeZone', description: 'Report public-space hazards and follow community response.', manifest: '/manifest.webmanifest', appleWebApp: { capable: true, title: 'SafeZone', statusBarStyle: 'black-translucent' }, icons: { icon: [{ url: '/safezone-icon.svg', type: 'image/svg+xml' }, { url: '/safezone-192.png', sizes: '192x192', type: 'image/png' }], apple: '/safezone-192.png' } };
export const viewport = { themeColor: '#e63946', width: 'device-width', initialScale: 1, viewportFit: 'cover' };
const googleFonts = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href={googleFonts} rel="stylesheet" /></head><body><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-2">Skip to content</a>{children}<InstallPrompt /></body></html>;
}
