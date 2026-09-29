import type { Metadata } from 'next';
import './globals.css';
import Navbar from '../components/navbar';
import { db } from '../lib/db/data-store';
import Footer from '../components/footer';
import { CartProvider } from '../lib/cart-context';
import { AuthProvider } from '../lib/auth-context';
import { ScrollProgressBar } from '../components/ui/motion';

export const metadata: Metadata = {
  title: 'INKTHREAD | Custom T-Shirts & Graphic Tees India',
  description:
    'Design your own custom printed t-shirts online in India. High-definition 300 DPI DTG printing on 240 GSM heavyweight combed cotton. Express pan-India delivery.',
  keywords: [
    'custom t-shirts india',
    'design your own t-shirt',
    'oversized t-shirts',
    'print on demand india',
    'graphic tees',
    'anime tees',
    'dtg printing india',
  ],
  authors: [{ name: 'INKTHREAD India' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'INKTHREAD | Custom T-Shirts & Graphic Tees India',
    description:
      'Design your own custom printed t-shirts online in India. High-definition 300 DPI DTG printing on 240 GSM heavyweight combed cotton.',
    url: 'https://inkthread.in',
    siteName: 'INKTHREAD',
    locale: 'en_IN',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await db.getSiteSettings();

  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#F8F6F2] text-[#111111] min-h-screen flex flex-col font-sans selection:bg-[#F65743] selection:text-white antialiased">
        <ScrollProgressBar />
        <AuthProvider>
          <CartProvider>
            <Navbar settings={settings} />
            <main className="flex-grow">{children}</main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
