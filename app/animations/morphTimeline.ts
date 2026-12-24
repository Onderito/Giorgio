import gsap from "gsap";
import { type Bounds, createRoundedShape } from "./roundedShape";

/** Ease de la fermeture : part tout de suite et se pose doucement dans le bouton. */
const CLOSE_EASE = "power3.out";

/**
 * Le bouton devient la card : il s'étire depuis son coin jusqu'à la place de la
 * card, vers le haut (contact) ou vers le bas (menu). Le mot du bouton glisse
 * dans le bandeau, ou ses barres se croisent.
 */
export function createMorphTimeline(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  const [shape] = q("[data-shape]") as HTMLElement[];
  const [card] = q("[data-morph-card]") as HTMLElement[];
  const [surface] = q("[data-morph-surface]");
  const [button] = q("[data-morph-button]") as HTMLElement[];
  const [label] = q("[data-morph-label]");
  const [title] = q("[data-morph-title]");
  const draw = createRoundedShape(shape);

  // La forme part exactement de la place du bouton.
  const height = root.offsetHeight;
  const bounds: Bounds = { left: -button.offsetWidth, right: 0, top: 0, bottom: height, radius: 4 };
  const corner = root.getBoundingClientRect();
  const place = card.getBoundingClientRect();
  const end = {
    left: place.left - corner.right,
    top: place.top - corner.top,
    bottom: place.bottom - corner.top,
  };

  // Le mot est accroché au coin haut gauche de la forme : il n'en sort jamais.
  const word = { x: 0, y: 0 };
  const wordEnd = { x: 0, y: 0 };
  if (label && title) {
    const from = label.getBoundingClientRect();
    const to = title.getBoundingClientRect();
    word.x = from.left - corner.right - bounds.left;
    word.y = from.top - corner.top;
    wordEnd.x = to.left - corner.right - end.left;
    wordEnd.y = to.top - corner.top - end.top;
  }
  const render = () => {
    draw(bounds);
    if (!title) return;
    gsap.set(title, {
      x: bounds.left + word.x - (end.left + wordEnd.x),
      y: bounds.top + word.y - (end.top + wordEnd.y),
    });
  };
  render();

  const tl = gsap.timeline({
    paused: true,
    onUpdate: render,
    defaults: { easeReverse: CLOSE_EASE },
  });
  tl.set([shape, card], { autoAlpha: 1 }, 0.001);
  // La forme prend la place du bouton, qui ne doit plus recevoir les clics.
  tl.set(button, { opacity: 0, pointerEvents: "none" }, 0.001);

  // Un très léger dépassement, comme un ressort bien amorti.
  const spring = "back.out(0.9)";
  tl.to(bounds, { left: end.left, duration: 0.6, ease: spring }, 0);
  tl.to(bounds, { top: end.top, bottom: end.bottom, duration: 0.6, ease: spring }, 0.06);
  // Les angles s'arrondissent en route, puis se resserrent.
  tl.to(bounds, { radius: 18, duration: 0.2, ease: "power2.out" }, 0);
  tl.to(bounds, { radius: 6.4, duration: 0.4, ease: "power2.inOut" }, 0.2);

  // Les deux barres du menu se croisent pour former la croix.
  tl.fromTo(
    q("[data-morph-line]"),
    { y: (i: number) => (i ? 3 : -3), rotation: 0 },
    { y: 0, rotation: (i: number) => (i ? -45 : 45), duration: 0.45, ease: "power3.out" },
    0.05,
  );
  tl.to(word, { ...wordEnd, duration: 0.5, ease: "power2.out" }, 0);
  tl.fromTo(
    q("[data-morph-item]"),
    { y: 10, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.035, ease: "power3.out" },
    0.32,
  );
  tl.set(surface, { autoAlpha: 1 }, 0.68);

  return tl;
}
