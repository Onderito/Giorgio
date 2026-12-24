"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useClickSound } from "../animations/useClickSound";
import { useFooterAnimation } from "../animations/useFooterAnimation";
import { useSmoothScroll } from "../animations/useSmoothScroll";
import { SHUTTER } from "../intro/config";
import { INSTAGRAM_URL } from "../services/config";
import { CALL, LEGAL, SHUTTER_CLICK_VOLUME } from "./config";

/** Même tracé pour les quatre coins, simplement tourné. Au survol, ils s'écartent. */
const CORNERS = [
  { place: "left-0 top-0", image: "rotate-180 group-hover:-translate-x-1.5 group-hover:-translate-y-1.5" },
  { place: "right-0 top-0", image: "-rotate-90 group-hover:translate-x-1.5 group-hover:-translate-y-1.5" },
  { place: "left-0 bottom-0", image: "rotate-90 group-hover:-translate-x-1.5 group-hover:translate-y-1.5" },
  { place: "right-0 bottom-0", image: "group-hover:translate-x-1.5 group-hover:translate-y-1.5" },
];

export default function Footer() {
  const rootRef = useFooterAnimation();
  const shutterRef = useClickSound(SHUTTER_CLICK_VOLUME, SHUTTER);
  const scrollToSection = useSmoothScroll();

  return (
    <footer
      ref={rootRef}
      className="relative flex h-lvh items-center justify-center bg-[#1c1c1c] font-mono uppercase text-[#e1e1e1]"
    >
      <a
        href="#top"
        onClick={scrollToSection}
        className="max-md:hidden absolute left-1/2 top-[15px] -translate-x-1/2 whitespace-nowrap text-[13px] leading-[17px]"
      >
        Back to top
      </a>

      <a
        href={INSTAGRAM_URL}
        onClick={() => shutterRef.current()}
        target="_blank"
        rel="noreferrer"
        aria-label={`${CALL}, message on Instagram`}
        className="group relative block pl-[13px] pr-[8px] text-[clamp(32px,11vw,40px)] md:text-[clamp(40px,6.35vw,96px)] leading-[1.3] tracking-[-0.02em]"
      >
        {/* Chaque lettre remonte sous le masque, comme le prénom de l'intro. */}
        <span aria-hidden className="flex overflow-hidden whitespace-pre">
          {[...CALL].map((letter, i) => (
            <span key={i} data-footer-letter className="invisible inline-block">
              {letter}
            </span>
          ))}
        </span>
        {CORNERS.map(({ place, image }) => (
          <span key={place} data-footer-corner className={`invisible pointer-events-none absolute ${place}`}>
            <img src="/works/corner.svg" alt="" className={`transition-transform duration-300 ease-out ${image}`} />
          </span>
        ))}
      </a>

      <ul className="absolute inset-x-5 bottom-[17px] flex justify-between text-[12px] leading-[16px]">
        {LEGAL.map(({ label, href }) => (
          <li key={label}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}
