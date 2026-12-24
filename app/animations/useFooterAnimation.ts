"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Le menu fixe s'efface quand le footer arrive : il passerait sur les services. */
function hideNavOverFooter(footer: HTMLElement | null, reduced: boolean) {
  // Le menu est hors du footer, donc hors de la portée de useGSAP.
  gsap.to(document.querySelector("[data-site-nav]"), {
    y: reduced ? 0 : -48,
    autoAlpha: 0,
    duration: reduced ? 0 : 0.4,
    ease: "power2.out",
    scrollTrigger: {
      trigger: footer,
      start: "top bottom-=20",
      toggleActions: "play none none reverse",
    },
  });
}

/** Départ des coins, vers l'extérieur : haut gauche, haut droit, bas gauche, bas droit. */
const SPREAD = 24;

/** À l'arrivée sur le footer, le texte monte et le cadre se resserre autour, une seule fois. */
export function useFooterAnimation() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const letters = "[data-footer-letter]";
      const corners = "[data-footer-corner]";
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      hideNavOverFooter(rootRef.current, reduced);
      if (reduced) {
        gsap.set([letters, corners], { autoAlpha: 1 });
        return;
      }

      const tl = gsap.timeline({
        // Quand le texte, au centre du footer, est entré dans l'écran.
        scrollTrigger: { trigger: rootRef.current, start: "top 40%", once: true },
      });
      tl.fromTo(
        letters,
        { yPercent: 110, autoAlpha: 1 },
        { yPercent: 0, duration: 0.9, stagger: 0.04, ease: "expo.out" },
      );
      tl.fromTo(
        corners,
        {
          x: (i: number) => (i % 2 ? SPREAD : -SPREAD),
          y: (i: number) => (i > 1 ? SPREAD : -SPREAD),
          autoAlpha: 0,
        },
        { x: 0, y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out" },
        0.25,
      );
    },
    { scope: rootRef },
  );

  return rootRef;
}
