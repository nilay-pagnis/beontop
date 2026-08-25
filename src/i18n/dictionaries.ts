export type Dictionary = {
  brand: string;
  tagline: string;
  nav: {
    leaderboard: string;
    categories: string;
    about: string;
    listCta: string;
  };
  stats: {
    online: string;
    visitors: string;
    raised: string;
    seeStats: string;
  };
  toggle: {
    allTime: string;
    today: string;
  };
  submit: {
    placeholder: string;
    helper: string;
    bidPlaceholder: string;
    cta: string;
  };
  claim: string;
  activity: string;
  empty: string;
  footer: {
    rules: string;
    terms: string;
    privacy: string;
    built: string;
  };
};

export const en: Dictionary = {
  brand: "BidRank India",
  tagline: "🇮🇳 Built for Indian builders",
  nav: {
    leaderboard: "Leaderboard",
    categories: "Categories",
    about: "About",
    listCta: "List your product",
  },
  stats: {
    online: "online now",
    visitors: "visitors since launch",
    raised: "raised",
    seeStats: "see stats →",
  },
  toggle: {
    allTime: "All-time",
    today: "Today",
  },
  submit: {
    placeholder: "Paste URL or @handle",
    helper: "Already on the list? Enter the same URL to raise your bid.",
    bidPlaceholder: "Bid ₹",
    cta: "Claim a rank",
  },
  claim: "Claim this rank for",
  activity: "Live activity",
  empty: "No listings yet. Be the first to claim a rank.",
  footer: {
    rules: "Rules",
    terms: "Terms",
    privacy: "Privacy",
    built: "Pay-to-rank. No ads. No algorithm.",
  },
};

export const hi: Dictionary = {
  brand: "BidRank India",
  tagline: "🇮🇳 भारतीय बिल्डर्स के लिए",
  nav: {
    leaderboard: "लीडरबोर्ड",
    categories: "श्रेणियाँ",
    about: "परिचय",
    listCta: "प्रोडक्ट लिस्ट करें",
  },
  stats: {
    online: "अभी ऑनलाइन",
    visitors: "लॉन्च से विज़िटर",
    raised: "एकत्र",
    seeStats: "आँकड़े देखें →",
  },
  toggle: {
    allTime: "ऑल-टाइम",
    today: "आज",
  },
  submit: {
    placeholder: "URL या @हैंडल पेस्ट करें",
    helper: "पहले से लिस्ट है? बिड बढ़ाने के लिए वही URL डालें।",
    bidPlaceholder: "बिड ₹",
    cta: "रैंक क्लेम करें",
  },
  claim: "इस रैंक को क्लेम करें",
  activity: "लाइव एक्टिविटी",
  empty: "अभी कोई लिस्टिंग नहीं। पहले रैंक के लिए बिड करें।",
  footer: {
    rules: "नियम",
    terms: "शर्तें",
    privacy: "गोपनीयता",
    built: "पे-टू-रैंक। बिना विज्ञापन। बिना एल्गोरिदम।",
  },
};

export type Locale = "en" | "hi";

export function getDict(locale: Locale): Dictionary {
  return locale === "hi" ? hi : en;
}
