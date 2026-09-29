import { NextResponse } from 'next/server';
import { db } from '../../lib/db/data-store';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://inkthread.in';
  const { products } = await db.getProducts({ limit: 500 });

  const staticRoutes = [
    { path: '', priority: '1.0', changefreq: 'daily' },
    { path: '/shop', priority: '0.9', changefreq: 'daily' },
    { path: '/create-your-own', priority: '0.95', changefreq: 'weekly' },
    { path: '/about', priority: '0.6', changefreq: 'monthly' },
    { path: '/contact', priority: '0.6', changefreq: 'monthly' },
    { path: '/faq', priority: '0.5', changefreq: 'monthly' },
    { path: '/policies/shipping', priority: '0.4', changefreq: 'monthly' },
    { path: '/policies/returns', priority: '0.4', changefreq: 'monthly' },
    { path: '/policies/privacy', priority: '0.4', changefreq: 'monthly' },
    { path: '/policies/terms', priority: '0.4', changefreq: 'monthly' },
  ];

  const now = new Date().toISOString();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  // Static routes
  for (const route of staticRoutes) {
    xml += `
  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
  }

  // Dynamic Product routes
  for (const prod of products) {
    xml += `
  <url>
    <loc>${baseUrl}/shop/${prod.slug}</loc>
    <lastmod>${prod.updatedAt || now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  }

  xml += `
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
