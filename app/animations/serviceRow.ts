import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

/** Ouverture : démarre doucement, puis accélère et se pose sans traîner. */
const OPEN = { duration: 0.7, ease: CustomEase.create("service", "0.6,0,0.2,1") };
/** Fermeture : deux fois plus rapide. */
const CLOSE = { duration: 0.35, ease: "power2.out" };
/** Opacité des autres lignes pendant un survol. */
const DIMMED = 0.3;

/**
 * Prépare une ligne et renvoie la fonction qui l'ouvre ou la ferme.
 * La photo s'ouvre entre les deux parties du nom et pousse la seconde.
 * Le volet et l'image glissent en sens inverse : la photo se dévoile sans bouger
 * ni se déformer. Seul transform est animé.
 */
export function createServiceRow(row: HTMLElement) {
  const frame = row.querySelector<HTMLElement>("[data-service-frame]")!;
  const reveal = row.querySelector<HTMLElement>("[data-service-reveal]")!;
  const image = row.querySelector<HTMLElement>("[data-service-image]")!;
  const end = row.querySelector<HTMLElement>("[data-service-end]")!;
  const state = { progress: 0 };

  const render = () => {
    const { progress } = state;
    const hidden = (1 - progress) * frame.offsetWidth;
    const gap = frame.offsetLeft;
    // Un nom qui a déjà une espace à cet endroit a besoin d'être moins poussé.
    const text = end.textContent ?? "";
    const space = text.startsWith(" ") ? end.offsetWidth / text.length : 0;

    gsap.set(frame, { visibility: progress > 0.001 ? "visible" : "hidden" });
    gsap.set(reveal, { x: -hidden });
    gsap.set(image, { x: hidden });
    gsap.set(end, { x: progress * (frame.offsetWidth + gap * 2 - space) });
  };

  const toggle = (open: boolean, dimmed: boolean, immediate = false) => {
    gsap.to(row, {
      opacity: dimmed ? DIMMED : 1,
      duration: immediate ? 0 : 0.3,
      ease: "power2.out",
      overwrite: true,
    });
    if (immediate) {
      gsap.killTweensOf(state);
      state.progress = open ? 1 : 0;
      render();
      return;
    }
    gsap.to(state, {
      progress: open ? 1 : 0,
      ...(open ? OPEN : CLOSE),
      overwrite: true,
      onUpdate: render,
    });
  };

  return { toggle, render };
}
