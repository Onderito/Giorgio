"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { SMOOTH_EASE, SMOOTHNESS, WORKS_VOLUME } from "../works/config";
import { createSwipe } from "./createSwipe";
import { useClickSound } from "./useClickSound";
import { createWorksCarousel } from "./worksCarousel";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Même limite que « md » dans Tailwind. */
const DESKTOP = "(min-width: 768px)";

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
      const { place, getStep } = createWorksCarousel(root);
      const state = { position: 0 };
      let current = 0;
      let layers = false;

      const render = () => {
        // Mouvement réduit : on passe d'une photo à l'autre sans glissement.
        place(reduced ? Math.round(state.position) : state.position, layers);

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
        // En venant du mobile, on repart de la photo qui correspond au scroll.
        state.position = triggerRef.current.progress * last;
        render();

        return () => {
          triggerRef.current = null;
        };
      });

      // Les photos suivent le doigt, gardent leur élan, puis se posent au centre.
      mm.add(`not all and ${DESKTOP}`, () => {
        const swipe = swipeRef.current;
        if (!swipe) return;
        const stop = createSwipe(swipe, {
          getStep,
          start: current,
          onMove: (position, moving) => {
            // Sur la carte graphique seulement pendant le geste : Safari vide cette
            // mémoire quand la section quitte l'écran, et ferait un flash au retour.
            layers = moving;
            state.position = gsap.utils.wrap(0, count, position);
            render();
          },
        });
        return () => {
          layers = false;
          stop();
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
    // Sur mobile, c'est le glissement qui change de photo.
    const trigger = triggerRef.current;
    if (!trigger) return;
    window.scrollTo({
      top: trigger.start + (index / (count - 1)) * (trigger.end - trigger.start),
      // D'un bout à l'autre de la galerie, on saute au lieu de tout faire défiler.
      behavior:
        prefersReducedMotion() || Math.abs(index - active) > 2 ? "instant" : "smooth",
    });
  };

  return { rootRef, swipeRef, active, goTo };
}
