"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "./ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MithilaLotus } from "./MithilaMotifs";
import { SkeletonHandoff, ProductCardSkeleton } from "@/components/motion";

export function BestsellersSection() {
  // Query bestseller products first, or latest active catalogue
  const { data, isLoading, isError, refetch } = useProducts({ limit: 12, sort: "newest" });
  const allProducts = data?.products || [];
  const bestsellersOnly = allProducts.filter((p) => p.isBestseller);
  const products = (bestsellersOnly.length > 0 ? bestsellersOnly : allProducts).slice(0, 4);

  return (
    <section className="bg-white py-16 sm:py-24 border-b border-[#E2D7C3] relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#244C38] mb-2.5">
              <MithilaLotus className="h-3.5 w-3.5 text-[#C49A50]" />
              <span>Customer Acclaim</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#292820]">
              Bestselling Harvests
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#6E685C] max-w-xl leading-relaxed">
              Our most celebrated roasted foxnut packs, prepared in small batches and loved across Indian homes.
            </p>
          </div>

          <Link href="/products" className="hidden sm:inline-flex">
            <Button
              variant="outline"
              className="gap-2 rounded-full border-[#C49A50] hover:bg-[#B85C38] hover:text-white hover:border-[#B85C38] transition-all text-xs font-semibold uppercase tracking-wider"
            >
              View Full Pantry <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Products Grid with Smooth Skeleton Handoff */}
        <SkeletonHandoff
          isLoading={isLoading}
          skeleton={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          {isError ? (
            <div className="rounded-3xl border border-[#E2D7C3] bg-[#F7F0E3]/60 p-12 text-center space-y-3">
              <h3 className="font-serif text-lg font-bold text-[#292820]">
                Could not load bestselling harvests
              </h3>
              <p className="text-sm text-[#6E685C] max-w-md mx-auto">
                Please check your connection and try again.
              </p>
              <Button
                onClick={() => refetch()}
                variant="outline"
                className="rounded-full border-[#C49A50]"
              >
                Retry
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#E2D7C3] bg-[#F7F0E3]/60 p-12 text-center">
              <MithilaLotus className="h-10 w-10 text-[#C49A50] mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold text-[#292820] mb-1">
                Fresh Harvest Roasting in Progress
              </h3>
              <p className="text-sm text-[#6E685C] max-w-md mx-auto mb-6">
                Our artisanal makhana batches are freshly prepared every week. Explore all active collections in our shop.
              </p>
              <Link href="/products">
                <Button className="rounded-full bg-[#B85C38] text-white">
                  Browse Shop
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </SkeletonHandoff>

        {/* Mobile View All Button */}
        <div className="mt-8 text-center sm:hidden">
          <Link href="/products">
            <Button
              variant="outline"
              className="w-full rounded-full border-[#C49A50] text-[#292820] font-semibold text-xs uppercase tracking-wider"
            >
              View Full Pantry <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
