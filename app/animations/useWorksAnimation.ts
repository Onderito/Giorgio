"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { SMOOTH_EASE, SMOOTHNESS, SWIPE, WORKS_VOLUME } from "../works/config";
import { useClickSound } from "./useClickSound";
import { createWorksCarousel } from "./worksCarousel";

gsap.registerPlugin(useGSAP, ScrollTrigger, Draggable, InertiaPlugin);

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
        layers = true;
        // On fait glisser un élément invisible, dont la position place les photos.
        const proxy = document.createElement("div");
        let step = getStep();
        gsap.set(proxy, { x: -current * step });

        const getRaw = () => -Number(gsap.getProperty(proxy, "x")) / step;
        const update = () => {
          state.position = gsap.utils.wrap(0, count, getRaw());
          render();
        };
        const onResize = () => {
          gsap.killTweensOf(proxy);
          const raw = Math.round(getRaw());
          step = getStep();
          gsap.set(proxy, { x: -raw * step });
          update();
        };
        update();

        /** Pose la photo la plus proche au centre, ou sa voisine. */
        const settle = (direction = 0) =>
          gsap.to(proxy, {
            x: -(Math.round(getRaw()) + direction) * step,
            duration: SWIPE.minDuration,
            ease: "power3.out",
            overwrite: true,
            onUpdate: update,
          });
        // Doigt posé pendant l'élan, puis la page descend : la photo se recale quand même.
        const check = gsap.delayedCall(0.1, () => {
          if (!draggable.isPressed && !gsap.isTweening(proxy)) settle();
        });

        const [draggable] = Draggable.create(proxy, {
          type: "x",
          trigger: swipe,
          inertia: true,
          throwResistance: SWIPE.resistance,
          minDuration: SWIPE.minDuration,
          maxDuration: SWIPE.maxDuration,
          overshootTolerance: 0,
          snap: { x: (value: number) => Math.round(value / step) * step },
          onDrag: update,
          onThrowUpdate: update,
          // Toucher un bord amène la photo voisine.
          onClick: (event: PointerEvent) => {
            const side = event.clientX / window.innerWidth;
            settle(side < 0.15 ? -1 : side > 0.85 ? 1 : 0);
          },
        });
        const onTouchEnd = () => check.restart(true);
        swipe.addEventListener("touchend", onTouchEnd, { passive: true });
        swipe.addEventListener("touchcancel", onTouchEnd, { passive: true });
        window.addEventListener("resize", onResize);
        return () => {
          layers = false;
          swipe.removeEventListener("touchend", onTouchEnd);
          swipe.removeEventListener("touchcancel", onTouchEnd);
          check.kill();
          draggable.kill();
          gsap.killTweensOf(proxy);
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
