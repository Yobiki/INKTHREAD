import type { Metadata } from 'next';
import './globals.css';
import Navbar from '../components/navbar';
import { db } from '../lib/db/data-store';
import Footer from '../components/footer';
import { CartProvider } from '../lib/cart-context';
import { AuthProvider } from '../lib/auth-context';
import { ScrollProgressBar } from '../components/ui/motion';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await db.getSiteSettings();
  const brandName = settings.brand?.name || 'INKTHREAD';
  const favicon = settings.brand?.faviconUrl || settings.brand?.iconUrl || '/favicon.ico';
  const title = settings.seo?.defaultTitle || `${brandName} | Custom T-Shirts & Graphic Tees India`;
  const description =
    settings.seo?.defaultDescription ||
    'Design your own custom printed t-shirts online in India. High-definition 300 DPI DTG printing on 240 GSM heavyweight combed cotton. Express pan-India delivery.';

  return {
    title,
    description,
    keywords: settings.seo?.keywords?.length
      ? settings.seo.keywords
      : [
          'custom t-shirts india',
          'design your own t-shirt',
          'oversized t-shirts',
          'print on demand india',
          'graphic tees',
          'anime tees',
          'dtg printing india',
        ],
    authors: [{ name: `${brandName} India` }],
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
    openGraph: {
      title,
      description,
      url: 'https://inkthread.in',
      siteName: brandName,
      locale: 'en_IN',
      type: 'website',
      images: settings.seo?.ogImageUrl ? [{ url: settings.seo.ogImageUrl }] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await db.getSiteSettings();
  const favicon = settings.brand?.faviconUrl || settings.brand?.iconUrl || '/favicon.ico';

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href={favicon} />
        <link rel="apple-touch-icon" href={favicon} />
      </head>
      <body className="bg-[#F8F6F2] text-[#111111] min-h-screen flex flex-col font-sans selection:bg-[#F65743] selection:text-white antialiased">
        <ScrollProgressBar />
        <AuthProvider>
          <CartProvider>
            <Navbar settings={settings} />
            <main className="flex-grow">{children}</main>
            <Footer settings={settings} />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
