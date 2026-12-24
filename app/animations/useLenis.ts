"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

/** Douceur du scroll : 0.1 = fluide, 0.05 = très flottant, 0.2 = réactif. */
const LERP = 0.1;

let lenis: Lenis | null = null;

/** Arrête la glisse en cours, avant une remontée animée par exemple. */
export function stopGlide() {
  lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
}

/** Vrai si ce geste fait défiler une section qui a déjà sa propre glisse. */
function isInOwnScroll(deltaY: number) {
  return [...document.querySelectorAll("[data-own-scroll]")].some((section) => {
    const { top, bottom } = section.getBoundingClientRect();
    return deltaY > 0
      ? top <= 1 && bottom > window.innerHeight + 1
      : top < -1 && bottom >= window.innerHeight - 1;
  });
}

/** Scroll fluide sur toute la page, sur la même horloge que GSAP. */
export function useLenis() {
  useEffect(() => {
    // Au doigt, le navigateur est déjà fluide : Lenis ne ferait qu'écouter chaque
    // geste et retarder le scroll.
    if (ScrollTrigger.isTouch === 1) return;

    const instance: Lenis = new Lenis({
      lerp: LERP,
      // false = le navigateur scrolle normalement.
      virtualScroll: ({ deltaY }) => {
        if (document.documentElement.hasAttribute("data-intro")) return false;
        // Une glisse déjà lancée va au bout, pour ne pas s'arrêter net en entrant.
        return instance.isScrolling === "smooth" || !isInOwnScroll(deltaY);
      },
    });
    lenis = instance;

    const raf = (time: number) => instance.raf(time * 1000);
    instance.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);

    return () => {
      gsap.ticker.remove(raf);
      instance.destroy();
      lenis = null;
    };
  }, []);
}
