import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db } from '../../../lib/db/data-store';
import ProductDetailView from '../../../components/shop/product-detail-view';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await db.getProductBySlug(params.slug);
  if (!product) {
    return { title: 'Product Not Found | INKTHREAD' };
  }

  return {
    title: `${product.title} | INKTHREAD India`,
    description: product.description,
    keywords: product.seo.keywords,
    openGraph: {
      title: product.title,
      description: product.description,
      images: product.images[0] ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await db.getProductBySlug(params.slug);
  if (!product) {
    notFound();
  }

  const { products: related } = await db.getProducts({
    category: product.category,
    limit: 5,
  });

  const filteredRelated = related.filter((p) => p.id !== product.id);

  // Schema.org JSON-LD structured data for Google Product rich results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: product.images,
    description: product.description,
    sku: product.variants[0]?.sku || product.id,
    brand: {
      '@type': 'Brand',
      name: 'INKTHREAD',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'INKTHREAD India',
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailView product={product} relatedProducts={filteredRelated} />
    </>
  );
}
