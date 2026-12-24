"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { rollLabel } from "./rollLabel";
import { prefersReducedMotion, useMorphCard } from "./useMorphCard";

gsap.registerPlugin(useGSAP);

const COPIED_DURATION = 1600;

export function useContactAnimation() {
  const card = useMorphCard();
  const { rootRef } = card;
  const labelRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  // « Copied » arrive du bas et remplace l'adresse, comme le bouton des services.
  useGSAP(
    () => {
      const next = copied ? 1 : 0;
      if (labelRef.current === next) return;
      const labels = gsap.utils.toArray<HTMLElement>("[data-copy-label]", rootRef.current);
      rollLabel(labels, labelRef.current, next, prefersReducedMotion());
      labelRef.current = next;
    },
    { scope: rootRef, dependencies: [copied] },
  );

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_DURATION);
    return () => clearTimeout(timer);
  }, [copied]);

  // Remis à zéro au démontage, pour réinitialiser les textes au retour.
  useEffect(
    () => () => {
      labelRef.current = null;
    },
    [],
  );

  return { ...card, copied, setCopied };
}
