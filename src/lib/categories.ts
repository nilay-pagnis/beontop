import type { Category } from "./types";

export const CATEGORIES: Category[] = [
  { id: "cat-seo", slug: "seo-ai-visibility", name: "SEO & AI Visibility", icon: "🔍" },
  { id: "cat-agents", slug: "ai-agents-infra", name: "AI Agents & Infra", icon: "🤖" },
  { id: "cat-marketing", slug: "marketing-advertising", name: "Marketing & Advertising", icon: "📢" },
  { id: "cat-devtools", slug: "developer-tools", name: "Developer Tools", icon: "🛠️" },
  { id: "cat-productivity", slug: "productivity", name: "Productivity", icon: "⚡" },
  { id: "cat-d2c", slug: "d2c-ecommerce", name: "D2C & Ecommerce", icon: "🛍️" },
  { id: "cat-fintech", slug: "fintech-upi", name: "Fintech & UPI Tools", icon: "💳" },
  { id: "cat-edtech", slug: "edtech", name: "EdTech", icon: "📚" },
  { id: "cat-health", slug: "health-wellness", name: "Health & Wellness", icon: "💚" },
  { id: "cat-re", slug: "real-estate", name: "Real Estate", icon: "🏠" },
  { id: "cat-hiring", slug: "hiring-jobs", name: "Hiring & Jobs", icon: "💼" },
  { id: "cat-regional", slug: "regional-language", name: "Regional Language Tools", icon: "🗣️" },
  { id: "cat-crypto", slug: "crypto-web3", name: "Crypto & Web3", icon: "⛓️" },
  { id: "cat-directories", slug: "directories", name: "Directories", icon: "📁" },
  { id: "cat-agencies", slug: "agencies", name: "Agencies", icon: "🏢" },
  { id: "cat-security", slug: "security-compliance", name: "Security & Compliance", icon: "🔒" },
  { id: "cat-news", slug: "news-media", name: "News & Media", icon: "📰" },
  { id: "cat-other", slug: "other", name: "Other", icon: "✨" },
];

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryById(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}
