import Link from "next/link";
import type { ReactNode } from "react";
import { LAST_UPDATED } from "./config";

/** Affiche une information, ou un rappel bien visible tant qu'elle manque. */
export function Field({ value, label }: { value: string; label: string }) {
  if (value) return <>{value}</>;
  return <mark className="bg-[#e1e1e1] px-1 text-[#212024]">[To complete: {label}]</mark>;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-[#3a3a3a] py-8 md:grid-cols-[1fr_2fr] md:gap-10">
      <h2 className="font-mono text-[13px] uppercase leading-[21px]">{title}</h2>
      <div className="flex max-w-[640px] flex-col gap-4 text-[16px] leading-[24px] text-[#e1e1e1]/80">
        {children}
      </div>
    </section>
  );
}

export default function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-[#1c1c1c] p-5 text-[#e1e1e1]">
      <header className="flex justify-between font-mono text-[13px] uppercase leading-[18px]">
        <Link href="/" className="text-[14px]">
          MadebyGio
        </Link>
        <Link href="/">Back to site</Link>
      </header>
      <h1 className="pb-12 pt-28 font-mono text-[clamp(36px,6.35vw,96px)] uppercase leading-[1.1] tracking-[-0.02em]">
        {title}
      </h1>
      {children}
      <p className="border-t border-[#3a3a3a] pt-5 font-mono text-[12px] uppercase text-[#e1e1e1]/50">
        Last updated: {LAST_UPDATED}
      </p>
    </main>
  );
}
