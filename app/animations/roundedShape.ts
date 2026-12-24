import gsap from "gsap";

/** Bords de la forme, en px depuis le coin haut droit du bouton. */
export type Bounds = { left: number; right: number; top: number; bottom: number; radius: number };

/**
 * Dessine un rectangle arrondi avec 4 disques et 2 barres. Un simple scale
 * déformerait les angles ; ici ils restent ronds, et seul transform est animé.
 */
export function createRoundedShape(root: HTMLElement) {
  const layers = gsap.utils.toArray<HTMLElement>("[data-shape-layer]", root).map((layer) => {
    const inset = Number(layer.dataset.shapeLayer);
    const parts = [...layer.children] as HTMLElement[];
    return { inset, corners: parts.slice(0, 4), bars: parts.slice(4) };
  });

  const place = (el: HTMLElement, x: number, y: number, width: number, height: number) =>
    gsap.set(el, { x, y, scaleX: width / el.offsetWidth, scaleY: height / el.offsetHeight });

  return (bounds: Bounds) => {
    for (const { inset, corners, bars } of layers) {
      const left = bounds.left + inset;
      const top = bounds.top + inset;
      const width = Math.max(bounds.right - inset - left, 0.01);
      const height = Math.max(bounds.bottom - inset - top, 0.01);
      const radius = Math.max(Math.min(bounds.radius - inset, width / 2, height / 2), 0.005);
      const size = radius * 2;

      corners.forEach((corner, i) =>
        place(
          corner,
          left + (i % 2 ? width - size : 0),
          top + (i > 1 ? height - size : 0),
          size,
          size,
        ),
      );
      place(bars[0], left + radius, top, Math.max(width - size, 0), height);
      place(bars[1], left, top + radius, width, Math.max(height - size, 0));
    }
  };
}
