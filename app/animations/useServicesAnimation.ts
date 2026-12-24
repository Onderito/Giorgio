"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { HOVER_VOLUME } from "../services/config";
import { rollLabel } from "./rollLabel";
import { createServiceRow } from "./serviceRow";
import { useClickSound } from "./useClickSound";

gsap.registerPlugin(useGSAP);

/** Temps passé sur une ligne avant le son (ms) : traverser la liste reste silencieux. */
const SOUND_DELAY = 70;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Ouvre la ligne survolée, estompe les autres et fait entrer son texte.
 * Sans survol, tout est fermé et le dernier texte reste affiché.
 */
export function useServicesAnimation() {
  const rootRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<ReturnType<typeof createServiceRow>[]>([]);
  const shownRef = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  // Dernier service survolé : le texte et le bouton le gardent après le survol.
  const [chosen, setChosen] = useState<number | null>(null);
  // Le premier texte du bouton est le texte général, avant tout survol.
  const label = chosen === null ? 0 : chosen + 1;
  const labelRef = useRef<number | null>(null);

  const hoverRef = useClickSound(HOVER_VOLUME);

  useEffect(() => {
    if (active === null) return;
    const timer = setTimeout(() => hoverRef.current(), SOUND_DELAY);
    return () => clearTimeout(timer);
  }, [active, hoverRef]);

  const open = (index: number) => {
    setActive(index);
    setChosen(index);
  };
  const close = () => setActive(null);

  useGSAP(
    () => {
      const rows = gsap.utils
        .toArray<HTMLElement>("[data-service]", rootRef.current)
        .map(createServiceRow);
      rowsRef.current = rows;

      // Les tailles changent entre mobile et ordinateur.
      const refresh = () => rows.forEach((row) => row.render());
      window.addEventListener("resize", refresh);
      return () => {
        window.removeEventListener("resize", refresh);
        rowsRef.current = [];
        shownRef.current = null;
        labelRef.current = null;
      };
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      rowsRef.current.forEach((row, i) =>
        row.toggle(i === active, active !== null && i !== active, reduced),
      );
    },
    { scope: rootRef, dependencies: [active] },
  );

  useGSAP(
    () => {
      if (chosen === null || shownRef.current === chosen) return;
      // Sur ordinateur, le premier texte est déjà affiché : rien à animer.
      const alreadyShown =
        shownRef.current === null && chosen === 0 && window.matchMedia("(min-width: 768px)").matches;
      shownRef.current = chosen;
      if (alreadyShown || prefersReducedMotion()) return;

      gsap.fromTo(
        "[data-service-text]",
        { y: 12, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, ease: "expo.out", overwrite: true },
      );
    },
    { scope: rootRef, dependencies: [chosen] },
  );

  useGSAP(
    () => {
      if (labelRef.current === label) return;
      const labels = gsap.utils.toArray<HTMLElement>("[data-book-label]", rootRef.current);
      rollLabel(labels, labelRef.current, label, prefersReducedMotion());
      labelRef.current = label;
    },
    { scope: rootRef, dependencies: [label] },
  );

  return { rootRef, active, chosen, label, open, close };
}
