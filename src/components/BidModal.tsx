"use client";

import { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { CATEGORIES } from "@/lib/categories";
import { formatINRCompact, paiseToRupees } from "@/lib/format";
import type { LeaderboardItem } from "@/lib/types";
import { ScannerSlot } from "@/components/ScannerSlot";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type Step = "details" | "amount" | "paying" | "success" | "error";

interface BidModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: Partial<{
    urlOrHandle: string;
    title: string;
    description: string;
    categoryId: string;
    amountRupees: number;
    listing: LeaderboardItem;
  }>;
  onSuccess?: () => void;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function BidModal({ open, onClose, prefill, onSuccess }: BidModalProps) {
  const [step, setStep] = useState<Step>("details");
  const [urlOrHandle, setUrlOrHandle] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [gstin, setGstin] = useState("");
  const [amountRupees, setAmountRupees] = useState(150);
  const [error, setError] = useState<string | null>(null);
  const [projectedRank, setProjectedRank] = useState<number | null>(null);
  const [result, setResult] = useState<{ rank: number; slug: string; title: string } | null>(null);
  const [thresholds, setThresholds] = useState<{ top1: number; top10: number; top50: number } | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    setStep("details");
    setError(null);
    setResult(null);
    setUrlOrHandle(prefill?.urlOrHandle ?? "");
    setTitle(prefill?.title ?? "");
    setDescription(prefill?.description ?? "");
    setCategoryId(prefill?.categoryId ?? CATEGORIES[0].id);
    setAmountRupees(
      prefill?.amountRupees ??
        (prefill?.listing ? Math.ceil(prefill.listing.claimPricePaise / 100) : 150),
    );
  }, [open, prefill]);

  const shareText = useMemo(() => {
    if (!result) return "";
    return `Just claimed #${result.rank} on BidRank India with ${result.title} 🔥\nhttps://bidrank.in/product/${result.slug}`;
  }, [result]);

  if (!open) return null;

  async function createAndPay() {
    setError(null);
    setStep("paying");
    try {
      const res = await fetch("/api/bids/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urlOrHandle,
          title,
          description,
          categoryId,
          amountRupees,
          ownerPhone,
          ownerEmail,
          gstin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create order");
        setStep("error");
        return;
      }
      setProjectedRank(data.projectedRank);
      setThresholds(data.thresholds);

      if (data.demoMode) {
        // Demo checkout — no Razorpay keys configured
        const verify = await fetch("/api/bids/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: data.orderId,
            razorpay_payment_id: `pay_demo_${Date.now()}`,
            razorpay_signature: `demo_${data.orderId}`,
          }),
        });
        const verified = await verify.json();
        if (!verify.ok) {
          setError(verified.error || "Verification failed");
          setStep("error");
          return;
        }
        setResult({ rank: verified.rank, slug: verified.slug, title: verified.title });
        setStep("success");
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 } });
        onSuccess?.();
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Could not load Razorpay Checkout");
        setStep("error");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: "INR",
        name: "BidRank India",
        description: `Bid for ${title}`,
        order_id: data.orderId,
        prefill: { contact: ownerPhone, email: ownerEmail || undefined },
        theme: { color: "#FF6B35" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verify = await fetch("/api/bids/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verified = await verify.json();
          if (!verify.ok) {
            setError(verified.error || "Verification failed");
            setStep("error");
            return;
          }
          setResult({ rank: verified.rank, slug: verified.slug, title: verified.title });
          setStep("success");
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 } });
          onSuccess?.();
        },
        modal: {
          ondismiss: () => setStep("amount"),
        },
      });
      rzp.open();
    } catch {
      setError("Network error. Please try again.");
      setStep("error");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-black/[0.06] bg-white/95 backdrop-blur-xl p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-foreground">
            {step === "success" ? "You're on the board!" : "List / raise your bid"}
          </h2>
          <button type="button" onClick={onClose} className="text-muted hover:text-foreground transition-colors">
            ✕
          </button>
        </div>

        <ScannerSlot />

        {(step === "details" || step === "amount") && (
          <div className="space-y-3">
            {step === "details" && (
              <>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-fg-secondary">URL or @handle</span>
                  <input
                    value={urlOrHandle}
                    onChange={(e) => setUrlOrHandle(e.target.value)}
                    className="glass-input w-full px-3 py-2"
                    placeholder="https://yoursite.in or @handle"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-fg-secondary">Title</span>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={80}
                    className="glass-input w-full px-3 py-2"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 flex justify-between font-medium text-fg-secondary">
                    Description
                    <span className="text-xs text-muted">{description.length}/160</span>
                  </span>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value.slice(0, 160))}
                    rows={2}
                    className="glass-input w-full px-3 py-2"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-fg-secondary">Category</span>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="glass-input w-full px-3 py-2"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white text-foreground">
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-fg-secondary">Phone (OTP identity)</span>
                  <input
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    className="glass-input w-full px-3 py-2"
                    placeholder="+9198XXXXXXXX"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium text-fg-secondary">Email (optional)</span>
                    <input
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      className="glass-input w-full px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium text-fg-secondary">GSTIN (optional)</span>
                    <input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      className="glass-input w-full px-3 py-2"
                      maxLength={15}
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={!urlOrHandle || !title || !description || !ownerPhone}
                  onClick={() => setStep("amount")}
                  className="btn-accent w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next — pick bid amount
                </button>
              </>
            )}

            {step === "amount" && (
              <>
                {thresholds && (
                  <div className="rounded-xl bg-accent/10 border border-accent/20 p-3 text-xs text-fg-secondary">
                    <p>₹{paiseToRupees(thresholds.top50).toLocaleString("en-IN")} to enter Top 50</p>
                    <p>₹{paiseToRupees(thresholds.top10).toLocaleString("en-IN")} for Top 10</p>
                    <p>₹{paiseToRupees(thresholds.top1).toLocaleString("en-IN")} for #1</p>
                  </div>
                )}
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-fg-secondary">Your bid (₹)</span>
                  <input
                    type="number"
                    min={150}
                    value={amountRupees}
                    onChange={(e) => setAmountRupees(Number(e.target.value))}
                    className="glass-input w-full px-3 py-3 text-2xl font-black tabular-nums"
                  />
                </label>
                <p className="text-sm text-muted">
                  Minimum fresh listing: ₹150. Outbids need the live claim price.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("details")}
                    className="rounded-xl border border-black/[0.06] bg-white px-4 py-3 font-semibold text-foreground hover:border-accent/30 transition"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={createAndPay}
                    className="btn-accent flex-1 py-3"
                  >
                    Pay {formatINRCompact(amountRupees * 100)} with UPI / Card
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {step === "paying" && (
          <div className="py-10 text-center">
            <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
            <p className="font-semibold">Opening secure checkout…</p>
            {projectedRank && (
              <p className="mt-1 text-sm text-muted">Projected rank: #{projectedRank}</p>
            )}
          </div>
        )}

        {step === "success" && result && (
          <div className="space-y-4 py-4 text-center">
            <p className="text-4xl font-black text-accent">#{result.rank}</p>
            <p className="text-lg font-semibold">You&apos;re now #{result.rank}!</p>
            <a
              href={`/product/${result.slug}`}
              className="btn-accent block py-3 text-center"
            >
              View your listing
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl border border-black/[0.06] bg-white py-3 font-semibold text-foreground text-center hover:border-accent/30 transition"
            >
              Share on X
            </a>
          </div>
        )}

        {step === "error" && (
          <div className="space-y-4 py-4 text-center">
            <p className="font-semibold text-danger">{error}</p>
            <button
              type="button"
              onClick={() => setStep("amount")}
              className="btn-accent w-full py-3"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
