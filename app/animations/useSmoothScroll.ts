"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import type { MouseEvent } from "react";
import { stopGlide } from "./useLenis";

gsap.registerPlugin(useGSAP, ScrollToPlugin);

const INTERRUPTIONS = ["wheel", "touchstart", "keydown"] as const;

/** Renvoie un onClick pour les liens « #section » : la page glisse au lieu de sauter. */
export function useSmoothScroll() {
  const { contextSafe } = useGSAP();

  return contextSafe((event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.querySelector(event.currentTarget.hash);
    if (!target) return;
    event.preventDefault();

    const top = target.getBoundingClientRect().top + window.scrollY;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top, behavior: "instant" });
      return;
    }

    stopGlide();
    // De 1 s pour un écran à 2 s pour toute la galerie.
    const screens = Math.abs(top - window.scrollY) / window.innerHeight;
    const release = () =>
      INTERRUPTIONS.forEach((name) => window.removeEventListener(name, stop));
    const tween = gsap.to(window, {
      scrollTo: { y: top, autoKill: false },
      duration: gsap.utils.clamp(1, 2, 0.9 + screens * 0.1),
      ease: "power3.inOut",
      overwrite: true,
      onComplete: release,
      onInterrupt: release,
    });
    // Le visiteur reprend la main dès qu'il scrolle.
    const stop = () => {
      tween.kill();
      release();
    };
    INTERRUPTIONS.forEach((name) =>
      window.addEventListener(name, stop, { passive: true }),
    );
  });
}
