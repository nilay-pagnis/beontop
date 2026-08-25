import { HomeBoard } from "@/components/HomeBoard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function TodayPage() {
  const testimonials = db.getTestimonials();
  return <HomeBoard testimonials={testimonials} initialPeriod="today" />;
}
