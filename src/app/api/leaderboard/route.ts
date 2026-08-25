import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") === "today" ? "today" : "all";
  const categorySlug = searchParams.get("category") || undefined;
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") || 50)));

  const data = db.getLeaderboard({ period, categorySlug, page, pageSize });
  return NextResponse.json(data, {
    headers: { "Cache-Control": "s-maxage=5, stale-while-revalidate=10" },
  });
}
