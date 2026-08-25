import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { getCategoryById } from "@/lib/categories";
import { normalizeUrlOrHandle, rupeesToPaise } from "@/lib/format";
import {
  claimPricePaise,
  rankForBid,
  thresholds,
  validateBidAmount,
} from "@/lib/ranking";
import { createRazorpayOrder, getPublicKeyId, isRazorpayConfigured } from "@/lib/razorpay";
import { containsProfanity, createOrderSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const rateMap = new Map<string, { count: number; reset: number }>();

function rateLimit(key: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.reset) {
    rateMap.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`create:${ip}`)) {
    return NextResponse.json({ error: "Too many attempts, try again in a minute" }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (containsProfanity(data.title) || containsProfanity(data.description)) {
    return NextResponse.json({ error: "Please keep the title and description clean." }, { status: 400 });
  }

  if (!getCategoryById(data.categoryId)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }

  if (!rateLimit(`phone:${data.ownerPhone}`, 10)) {
    return NextResponse.json({ error: "Too many attempts for this phone number" }, { status: 429 });
  }

  const { url, handle } = normalizeUrlOrHandle(data.urlOrHandle);
  const existing = db.getListingByUrlOrHandle(url, handle);
  const ranked = db.allListingsSorted();
  const amountPaise = rupeesToPaise(data.amountRupees);
  const existingRank = existing ? ranked.find((l) => l.id === existing.id)?.rank : undefined;
  const fiftieth = ranked[49]?.currentBidPaise ?? 0;

  const validation = validateBidAmount({
    amountPaise,
    existing: existing ?? null,
    existingRank,
    boardSize: ranked.length,
    fiftiethBidPaise: fiftieth,
  });

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  // If outbidding, ensure amount still beats live claim price (race guard)
  if (existing && existingRank) {
    const liveMin = claimPricePaise(existing.currentBidPaise, existingRank);
    if (amountPaise < liveMin) {
      return NextResponse.json(
        { error: `Someone updated this rank. New minimum is ₹${Math.floor(liveMin / 100).toLocaleString("en-IN")}.` },
        { status: 409 },
      );
    }
  }

  const receipt = nanoid(16);
  const order = await createRazorpayOrder({
    amountPaise,
    receipt,
    notes: {
      title: data.title.slice(0, 100),
      url: url.slice(0, 200),
      phone: data.ownerPhone,
    },
  });

  db.createPendingOrder({
    orderId: order.id,
    amountPaise,
    listingId: existing?.id ?? null,
    url,
    handle,
    title: data.title,
    description: data.description,
    categoryId: data.categoryId,
    ownerPhone: data.ownerPhone,
    ownerEmail: data.ownerEmail || null,
    gstin: data.gstin || null,
  });

  const projectedRank = rankForBid(
    ranked.map((l) => ({ id: l.id, currentBidPaise: l.currentBidPaise, createdAt: l.createdAt })),
    amountPaise,
    existing?.id,
  );

  return NextResponse.json({
    orderId: order.id,
    amountPaise: order.amount,
    currency: "INR",
    keyId: getPublicKeyId(),
    demoMode: !isRazorpayConfigured(),
    projectedRank,
    thresholds: thresholds(ranked),
  });
}
