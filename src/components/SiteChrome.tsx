"use client";

import { useState, type ReactNode } from "react";
import { Header } from "@/components/Header";
import { LocaleProvider } from "@/components/LocaleProvider";
import { BidModal } from "@/components/BidModal";
import { Footer } from "@/components/Footer";

export function SiteChrome({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <LocaleProvider>
      <div className="flex min-h-screen flex-col">
        <Header onListClick={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
        <Footer />
        <BidModal open={open} onClose={() => setOpen(false)} />
      </div>
    </LocaleProvider>
  );
}
