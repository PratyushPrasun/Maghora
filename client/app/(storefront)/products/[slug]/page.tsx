import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetails from "./ProductDetails";
import type { IProduct, ApiResponse, ProductListResponse } from "@/types/api";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://maghora.in").replace(/\/+$/, "");

function getApiBaseUrl() {
  const configured = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!configured) {
    throw new Error("Set API_URL or NEXT_PUBLIC_API_URL for server-side product rendering.");
  }
  const base = configured.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(base)) {
    throw new Error("The product API URL must be an absolute HTTP(S) URL.");
  }
  return base.endsWith("/api") ? base : `${base}/api`;
}

async function fetchProduct(slug: string): Promise<IProduct | null> {
  const response = await fetch(`${getApiBaseUrl()}/products/${encodeURIComponent(slug)}`, {
    next: { revalidate: 60 },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Product API returned ${response.status}`);
  const payload = (await response.json()) as ApiResponse<{ product: IProduct }>;
  return payload.data?.product ?? null;
}

async function fetchRelatedProducts(currentSlug: string): Promise<IProduct[]> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/products?page=1&limit=5&sort=newest`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as ApiResponse<ProductListResponse>;
    return (payload.data?.products ?? []).filter((product) => product.slug !== currentSlug).slice(0, 4);
  } catch (error) {
    console.error("[SEO] Failed to fetch related products:", error);
    return [];
  }
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) {
    return { title: "Flavour Not Found", robots: { index: false, follow: true } };
  }

  const title = product.seo?.title?.trim() || `${product.name} Flavoured Makhana | Maghora`;
  const description = product.seo?.description?.trim() || product.shortDescription?.trim() ||
    product.description?.trim() ||
    `Explore ${product.name} flavoured makhana by Maghora. Discover our roasted foxnut snack range.`;
  const image = product.images?.find((item) => item.isPrimary)?.url || product.images?.[0]?.url;
  const canonical = `${SITE_URL}/products/${product.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website", url: canonical, title, description, siteName: "Maghora",
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) notFound();
  const relatedProducts = await fetchRelatedProducts(slug);
  return <ProductDetails product={product} relatedProducts={relatedProducts} />;
}
