import gsap from "gsap";

const ROLL = { duration: 0.5, ease: "power3.out" };

/** Le nouveau texte arrive du bas et pousse l'ancien vers le haut, sous un masque. */
export function rollLabel(
  labels: HTMLElement[],
  previous: number | null,
  next: number,
  immediate: boolean,
) {
  if (previous === null || immediate) {
    gsap.killTweensOf(labels);
    gsap.set(labels, {
      yPercent: (i: number) => (i === next ? 0 : 100),
      visibility: "inherit",
    });
    return;
  }
  gsap.to(labels[previous], { yPercent: -100, ...ROLL, overwrite: true });
  gsap.fromTo(
    labels[next],
    { yPercent: 100 },
    { yPercent: 0, ...ROLL, overwrite: true },
  );
}
