"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { SMOOTH_EASE, SMOOTHNESS, SWIPE_LOOPS, WORKS_VOLUME } from "../works/config";
import { useClickSound } from "./useClickSound";
import { createWorksCarousel } from "./worksCarousel";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Même limite que « md » dans Tailwind. */
const DESKTOP = "(min-width: 768px)";

/** Largeur d'une case de la bande à glisser (0 quand elle est masquée). */
const getCell = (swipe: HTMLElement) =>
  swipe.querySelector("[data-cell]")?.getBoundingClientRect().width ?? 0;

/**
 * Ordinateur : le scroll de la page fait avancer les photos.
 * Mobile : on glisse sur le côté pour changer de photo, et descendre passe à la suite.
 */
export function useWorksAnimation(count: number) {
  const rootRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const swipeRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const clickRef = useClickSound(WORKS_VOLUME);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const last = count - 1;
      const reduced = prefersReducedMotion();
      const place = createWorksCarousel(root);
      const state = { position: 0 };
      let current = 0;

      const render = () => {
        // Mouvement réduit : on passe d'une photo à l'autre sans glissement.
        place(reduced ? Math.round(state.position) : state.position);

        // En boucle, on arrive à « count » entre la dernière et la première.
        const index = Math.round(state.position) % count;
        if (index === current) return;
        current = index;
        setActive(index);
        // Pas de son si on a quitté la galerie (retour en haut, par exemple).
        const trigger = triggerRef.current;
        const inside =
          !trigger || (window.scrollY >= trigger.start - 1 && window.scrollY <= trigger.end + 1);
        if (inside) clickRef.current();
      };
      render();

      const mm = gsap.matchMedia();

      mm.add(DESKTOP, () => {
        // Les photos rattrapent le scroll en douceur au lieu de le suivre à la lettre.
        const follow = gsap.quickTo(state, "position", {
          duration: SMOOTHNESS,
          ease: SMOOTH_EASE,
          onUpdate: render,
        });
        const update = (self: ScrollTrigger) => {
          const target = self.progress * last;
          if (reduced) {
            state.position = target;
            render();
          } else {
            follow(target);
          }
        };

        triggerRef.current = ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          onUpdate: update,
          // Les distances dépendent de la taille de l'écran : on replace tout.
          onRefresh: render,
          // À l'arrêt du scroll, la photo vers laquelle on allait se cale au centre.
          snap: {
            snapTo: 1 / last,
            inertia: false, // sinon GSAP prolonge l’élan et saute des photos
            duration: { min: 0.5, max: 1 },
            delay: 0.05,
            ease: "sine.out",
          },
        });

        return () => {
          triggerRef.current = null;
        };
      });

      // Le navigateur gère le geste (élan, calage) : les photos suivent le doigt.
      mm.add(`not all and ${DESKTOP}`, () => {
        const swipe = swipeRef.current;
        if (!swipe) return;
        const middle = Math.floor(SWIPE_LOOPS / 2) * count;
        // En cases depuis le début de la bande. On garde la photo en cours.
        let raw = middle + current;
        let touching = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const jump = () => swipe.scrollTo({ left: raw * getCell(swipe), behavior: "instant" });
        const settle = () => {
          if (touching) return;
          const centered = middle + gsap.utils.wrap(0, count, raw);
          if (Math.abs(centered - raw) < 0.5) return;
          raw = centered;
          jump();
        };
        const update = () => {
          const cell = getCell(swipe);
          // Bande masquée (l'écran vient de passer en grand) : rien à mesurer.
          if (!cell) return;
          raw = swipe.scrollLeft / cell;
          state.position = gsap.utils.wrap(0, count, raw);
          render();
          clearTimeout(timer);
          timer = setTimeout(settle, 150);
        };
        const onTouchStart = () => {
          touching = true;
        };
        const onTouchEnd = (event: TouchEvent) => {
          touching = event.touches.length > 0;
          clearTimeout(timer);
          timer = setTimeout(settle, 150);
        };
        const onResize = () => {
          if (!getCell(swipe)) return;
          raw = Math.round(raw);
          jump();
          render();
        };

        jump();
        update();
        swipe.addEventListener("scroll", update, { passive: true });
        swipe.addEventListener("touchstart", onTouchStart, { passive: true });
        swipe.addEventListener("touchend", onTouchEnd, { passive: true });
        swipe.addEventListener("touchcancel", onTouchEnd, { passive: true });
        window.addEventListener("resize", onResize);
        return () => {
          clearTimeout(timer);
          swipe.removeEventListener("scroll", update);
          swipe.removeEventListener("touchstart", onTouchStart);
          swipe.removeEventListener("touchend", onTouchEnd);
          swipe.removeEventListener("touchcancel", onTouchEnd);
          window.removeEventListener("resize", onResize);
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [count, clickRef] },
  );

  // La légende remonte sous son masque à chaque changement de photo.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-caption]",
        { yPercent: 100 },
        { yPercent: 0, duration: 0.45, stagger: 0.03, ease: "expo.out" },
      );
    },
    { scope: rootRef, dependencies: [active] },
  );

  const goTo = (index: number) => {
    const trigger = triggerRef.current;
    const swipe = swipeRef.current;
    // Sur mobile, le chemin le plus court peut passer par la fin de la boucle.
    const steps = trigger
      ? index - active
      : gsap.utils.wrap(-count / 2, count / 2, index - active);
    // D'un bout à l'autre de la galerie, on saute au lieu de tout faire défiler.
    const behavior = prefersReducedMotion() || Math.abs(steps) > 2 ? "instant" : "smooth";

    if (trigger) {
      const top = trigger.start + (index / (count - 1)) * (trigger.end - trigger.start);
      window.scrollTo({ top, behavior });
    } else if (swipe) {
      const cell = getCell(swipe);
      swipe.scrollTo({ left: (Math.round(swipe.scrollLeft / cell) + steps) * cell, behavior });
    }
  };

  return { rootRef, swipeRef, active, goTo };
}
