"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { createMorphTimeline } from "./morphTimeline";
import { POP, POP_REVERSE, POP_VOLUME } from "../contact/config";
import { useClickSound } from "./useClickSound";

gsap.registerPlugin(useGSAP);

/** Vitesse d'ouverture : 1 = normale, plus haut = plus rapide. */
const OPEN_SPEED = 1.3;
/** La fermeture rejoue l'ouverture à l'envers, plus vite. */
const CLOSE_SPEED = 2;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Bouton qui se transforme en card : ouverture, fermeture et sons. Partagé par le contact et le menu. */
export function useMorphCard() {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const popRef = useClickSound(POP_VOLUME, POP);
  const popReverseRef = useClickSound(POP_VOLUME, POP_REVERSE);
  const wasOpenRef = useRef(false);

  // Suit l'état de la card : toutes les façons de fermer ont leur son.
  useEffect(() => {
    if (wasOpenRef.current === open) return;
    wasOpenRef.current = open;
    (open ? popRef : popReverseRef).current();
  }, [open, popRef, popReverseRef]);

  useGSAP(
    () => {
      return () => {
        timelineRef.current = null;
      };
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      // Créée à la première ouverture : les polices sont chargées, les mesures justes.
      if (open) timelineRef.current ??= createMorphTimeline(rootRef.current!);
      const tl = timelineRef.current;
      if (!tl) return;
      if (prefersReducedMotion()) tl.pause().progress(open ? 1 : 0);
      else if (open) tl.timeScale(OPEN_SPEED).play();
      else tl.timeScale(CLOSE_SPEED).reverse();
    },
    { scope: rootRef, dependencies: [open] },
  );

  // Un clic à l'extérieur ou Échap ferme la card.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return { rootRef, buttonRef, open, setOpen };
}
