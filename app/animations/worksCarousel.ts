import gsap from "gsap";

/** Proportions de la maquette (1512 px de large). */
const SMALL = { x: 216 / 602, y: 156 / 536 };
/** Espaces entre les photos, en part de la largeur d'écran. */
const GAP = { center: 95 / 1512, side: 78 / 1512 };
/** Les petites photos sont centrées 12 px sous la grande. */
const SIDE_Y = 12;
/** Opacité de la deuxième photo de chaque côté. */
const FAR_OPACITY = 0.3;

/**
 * Renvoie une fonction qui place toutes les photos pour une position donnée
 * (0 = première photo, 1.5 = entre la deuxième et la troisième).
 * Seuls transform et opacity changent. `layers` confie les photos à la carte
 * graphique : Safari ne les redessine plus à chaque image.
 */
export function createWorksCarousel(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  const [stage] = q("[data-stage]") as HTMLElement[];
  const items = q("[data-work]").map((el) => ({
    el,
    image: el.querySelector("[data-work-image]"),
    left: el.querySelector("[data-veil='left']"),
    right: el.querySelector("[data-veil='right']"),
    hidden: false,
  }));
  const count = items.length;
  // Distance la plus courte : la dernière photo est à gauche de la première.
  const wrap = gsap.utils.wrap(-count / 2, count / 2);
  const mix = gsap.utils.interpolate;

  const measure = () => {
    const width = stage.offsetWidth;
    const small = width * SMALL.x;
    return {
      first: (width + small) / 2 + window.innerWidth * GAP.center,
      next: small + window.innerWidth * GAP.side,
    };
  };

  const place = (position: number, layers = false) => {
    const { first, next } = measure();

    items.forEach((item, i) => {
      const offset = wrap(i - position);
      const distance = Math.abs(offset);

      if (distance >= 3) {
        if (!item.hidden) {
          gsap.set(item.el, { autoAlpha: 0, x: 0, force3D: false });
          gsap.set(item.image, { scaleY: 1, force3D: false });
        }
        item.hidden = true;
        return;
      }
      item.hidden = false;

      const side = Math.min(distance, 1); // 0 au centre, 1 sur les côtés
      const scaleX = mix(1, SMALL.x, side);
      const scaleY = mix(1, SMALL.y, side);
      const x = distance <= 1 ? distance * first : first + (distance - 1) * next;
      const opacity =
        distance <= 1
          ? 1
          : distance <= 2
            ? mix(1, FAR_OPACITY, distance - 1)
            : mix(FAR_OPACITY, 0, distance - 2);

      gsap.set(item.el, {
        x: Math.sign(offset) * x,
        y: side * SIDE_Y,
        scaleX,
        scaleY,
        autoAlpha: opacity,
        force3D: layers,
      });
      // Le cadre change de format : l'image compense pour ne pas être déformée.
      gsap.set(item.image, { scaleY: scaleX / scaleY, force3D: layers });
      gsap.set(item.left, { opacity: offset < 0 ? side : 0 });
      gsap.set(item.right, { opacity: offset > 0 ? side : 0 });
    });
  };

  /** Distance entre la photo du centre et sa voisine. */
  return { place, getStep: () => measure().first };
}
