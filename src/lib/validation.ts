import { z } from "zod";

export const createOrderSchema = z.object({
  urlOrHandle: z.string().min(2).max(500),
  title: z.string().min(2).max(80),
  description: z.string().min(4).max(160),
  categoryId: z.string().min(1),
  amountRupees: z.number().int().min(150).max(10_000_000),
  ownerPhone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, "Enter a valid Indian phone number"),
  ownerEmail: z.string().email().optional().or(z.literal("")),
  gstin: z
    .string()
    .regex(/^[0-9A-Z]{15}$/i, "Invalid GSTIN")
    .optional()
    .or(z.literal("")),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

const BLOCKED = [
  /\b(fuck|shit|asshole|nigger|bastard)\b/i,
  /\b(viagra|casino-scam)\b/i,
];

export function containsProfanity(text: string): boolean {
  return BLOCKED.some((re) => re.test(text));
}
