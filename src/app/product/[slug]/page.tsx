import { notFound } from "next/navigation";
import { ProductView } from "@/components/ProductView";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = db.getListingBySlug(slug);
  if (!listing) notFound();
  const bids = db.getBidsForListing(listing.id);
  return <ProductView listing={listing} bids={bids} />;
}
