import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://inkthread.in';

  const robots = `User-agent: *
Allow: /
Allow: /shop
Allow: /shop/*
Allow: /create-your-own
Allow: /about
Allow: /contact
Allow: /faq
Allow: /policies/*

Disallow: /admin
Disallow: /admin/*
Disallow: /account
Disallow: /account/*
Disallow: /api/*
Disallow: /checkout
Disallow: /order-confirmation/*

Sitemap: ${baseUrl}/sitemap.xml
`;

  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
