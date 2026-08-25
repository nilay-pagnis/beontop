import { HomeBoard } from "@/components/HomeBoard";
import { getCategoryBySlug } from "@/lib/categories";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();
  const testimonials = db.getTestimonials();
  return (
    <HomeBoard
      testimonials={testimonials}
      initialPeriod="all"
      initialCategory={slug}
    />
  );
}
