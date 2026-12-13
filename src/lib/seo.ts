/**
 * Canonicals, hreflang alternates, social previews and structured data.
 *
 * Every address here is absolute and built from the same route table the
 * middleware rewrites with, so a canonical can never point at a URL the site
 * does not serve. Nothing in this file states a fact about the maison: names,
 * descriptions and images come from the page or the catalogue.
 */
import type { Metadata } from 'next';
import { photos, productPhoto, collectionPhoto, photoSrc, type Photo, type PhotoName } from './imagery';
import { publicPath } from './routes';
import { siteUrl } from './site';
import type { Locale } from './types';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export function absoluteUrl(path: string): string {
  const base = siteUrl();
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Absolute and percent-encoded, which is what a crawler should be handed for an Arabic path. */
export function absoluteEncoded(path: string): string {
  return encodeURI(absoluteUrl(path));
}

/**
 * The canonical for the current locale plus the alternates for both.
 *
 * `x-default` is the English page: English is the default language of the site, so a
 * visitor whose language we do not know lands there.
 */
export function pageAlternates(internal: string, locale: Locale): Metadata['alternates'] {
  const ar = absoluteEncoded(publicPath(internal, 'ar'));
  const en = absoluteEncoded(publicPath(internal, 'en'));
  return {
    canonical: locale === 'ar' ? ar : en,
    languages: { ar, en, 'x-default': en },
  };
}

/** The canonical absolute URL for one page and locale. */
export function canonicalUrl(internal: string, locale: Locale): string {
  return absoluteEncoded(publicPath(internal, locale));
}

/** Social preview files are generated from the same licensed photographs the page shows. */
export function ogImagePath(name: PhotoName): string {
  return `/og/${name}.jpg`;
}

export function socialImages(photo: Photo, alt: string) {
  return {
    openGraph: [
      {
        url: ogImagePath(photo.name),
        width: OG_WIDTH,
        height: OG_HEIGHT,
        alt,
      },
    ],
    twitter: [ogImagePath(photo.name)],
  };
}

export interface PageMetaInput {
  /** The internal route, which is what the route table is keyed by. */
  internal: string;
  locale: Locale;
  title: string;
  /** The document title, when it should not get the `· VH Uomo` template appended (the home page). */
  documentTitle?: Metadata['title'];
  description: string;
  photo: Photo;
  /** The preview image's alternative text, in the page's language. */
  photoAlt: string;
  /** `website` for sections, `article` is not used: there are no articles on this site. */
  type?: 'website' | 'profile';
  /** Private surfaces (cart, checkout, account, console) are never indexed. */
  index?: boolean;
}

/**
 * One page's metadata. Titles get the layout's `· VH Uomo` template, so the
 * house name is appended once and the page title stays readable.
 */
export function pageMetadata({
  internal,
  locale,
  title,
  documentTitle,
  description,
  photo,
  photoAlt,
  type = 'website',
  index = true,
}: PageMetaInput): Metadata {
  const url = canonicalUrl(internal, locale);
  const images = socialImages(photo, photoAlt);
  return {
    title: documentTitle ?? title,
    description,
    alternates: pageAlternates(internal, locale),
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true },
    openGraph: {
      type,
      siteName: 'VH Uomo',
      locale: locale === 'ar' ? 'ar_EG' : 'en_EG',
      alternateLocale: locale === 'ar' ? 'en_EG' : 'ar_EG',
      url,
      title,
      description,
      images: images.openGraph,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.twitter,
    },
  };
}

/** The photograph a section page uses, so its preview matches what the visitor sees. */
export function sectionPhoto(name: PhotoName): Photo {
  return photos[name];
}

export { productPhoto, collectionPhoto, photoSrc };

/**
 * Structured data. Only what the site can actually back up is emitted:
 * no address, no telephone, no opening hours, no aggregate rating, no review.
 * Those are owner-supplied facts and stay in CONTENT_NEEDS.md until they arrive.
 */
export function organisationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl()}/#organisation`,
    name: 'VH Uomo',
    url: siteUrl(),
    logo: absoluteUrl('/brand/vh-uomo-icon-512.png'),
    description: 'A Cairo maison for menswear: ready-to-wear tailoring, made-to-measure commissions and the VH Prive membership.',
  };
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl()}/#website`,
    name: 'VH Uomo',
    url: siteUrl(),
    inLanguage: ['ar', 'en'],
    publisher: { '@id': `${siteUrl()}/#organisation` },
  };
}

export interface BreadcrumbEntry {
  /** The internal route, so the crumb is built in the visitor's own language. */
  internal: string;
  name: string;
}

export function breadcrumbLd(entries: BreadcrumbEntry[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: entries.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: canonicalUrl(entry.internal, locale),
    })),
  };
}

export interface ProductLdInput {
  name: string;
  description: string;
  slug: string;
  sku: string;
  category: string | null;
  photo: Photo;
  priceCents: number;
  inStock: boolean;
  /** The catalogue is demonstration data until the maison's own pieces arrive. */
  demo: boolean;
}

/**
 * Product structured data. The offer is emitted because the shop really does
 * price and sell the piece, and it carries the demo flag the storefront shows
 * so the machine-readable copy is as honest as the visible one.
 */
export function productLd({ name, description, slug, sku, category, photo, priceCents, inStock, demo }: ProductLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    sku,
    image: [absoluteEncoded(ogImagePath(photo.name)), absoluteEncoded(photoSrc(photo))],
    brand: { '@type': 'Brand', name: 'VH Uomo' },
    ...(category ? { category } : {}),
    ...(demo ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'catalogueStatus', value: 'demonstration data' }] } : {}),
    offers: {
      '@type': 'Offer',
      url: absoluteEncoded(publicPath(`/product/${slug}`, 'en')),
      priceCurrency: 'EGP',
      price: (priceCents / 100).toFixed(2),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };
}
