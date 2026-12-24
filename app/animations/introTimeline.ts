import gsap from "gsap";

import type { Sound } from "../intro/sound";
import { SEQUENCE } from "../intro/config";

type IntroOptions = {
  audio: AudioContext;
  click: Sound;
  shutter: Sound;
  /** Appelé quand la page se dévoile, à la fin du défilement. */
  onReveal: () => void;
};

/** Instant (en s) de chaque changement : ça accélère puis ça ralentit nettement. */
function getCues(count: number) {
  const { start, fastest, end, slowdown } = SEQUENCE;
  const cues = [0];
  for (let i = 0; i < count; i++) {
    // De 1 à 0 sur les premières photos, de 0 à 1 sur les dernières.
    const speedUp = Math.max(0, 1 - i / 6);
    const slowDown = Math.max(0, (i - (count - 1 - slowdown)) / slowdown);
    const duration =
      fastest + (start - fastest) * speedUp ** 2 + (end - fastest) * slowDown ** 2;
    cues.push(cues[i] + duration / 1000);
  }
  return cues; // le dernier instant est celui du portrait
}

/**
 * Timeline complète de l'intro. Seuls transform et opacity sont animés
 * (autoAlpha = opacity + visibility).
 */
export function createIntroTimeline(
  root: HTMLElement,
  { audio, click, shutter, onReveal }: IntroOptions,
) {
  const q = gsap.utils.selector(root);
  const [left] = q("[data-word='left']");
  const [right] = q("[data-word='right']");
  const [frame] = q("[data-frame]") as HTMLElement[];
  const [media] = q("[data-media]");
  const letters = q("[data-letter]");
  const slides = q("[data-slide]");
  const fromTop = q("[data-from-top]");
  const fromBottom = q("[data-from-bottom]");
  const last = slides.length - 1;

  const show = (index: number) =>
    slides.forEach((slide, i) => gsap.set(slide, { autoAlpha: i === index ? 1 : 0 }));

  // Les photos tournent en boucle jusqu'au portrait, placé en dernier.
  const changes = Math.max(SEQUENCE.minChanges, last);
  const cues = getCues(changes);
  const duration = cues[changes];
  let tick: (() => void) | undefined;
  const stop = () => {
    if (tick) gsap.ticker.remove(tick);
  };

  /**
   * Sons et images suivent la même horloge : les sons sont programmés à
   * l'avance, et chaque image s'affiche quand son propre son est entendu.
   */
  const runSequence = () => {
    const withSound = audio.state === "running";
    const clock = () => (withSound ? audio.currentTime : performance.now() / 1000);
    const latency = withSound ? audio.outputLatency || audio.baseLatency || 0 : 0;
    const t0 = clock() + 0.05;
    cues.forEach((cue, i) => (i === changes ? shutter : click).play(t0 + cue));

    let current = -1;
    tick = () => {
      const elapsed = clock() - latency - t0;
      let index = current;
      while (index < changes && elapsed >= cues[index + 1]) index++;
      if (index === current) return;
      current = index;
      if (index < changes) return show((index + 1) % last); // l’image 0 est déjà affichée

      show(last);
      stop();
    };
    gsap.ticker.add(tick);
  };

  // Animations réduites : on affiche directement l'état final.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    show(last);
    gsap.set([...letters, ...fromTop, ...fromBottom, frame], { autoAlpha: 1 });
    onReveal();
    return stop;
  }

  // Au départ, les deux mots se touchent : chacun est décalé d'une demi-ouverture.
  const gap = parseFloat(getComputedStyle(frame).marginLeft);
  const offset = frame.offsetWidth / 2 + gap;

  // Le cadre s'ouvre en scaleX, son contenu fait l'inverse pour ne pas être déformé.
  const counterScale = () => {
    const scale = Number(gsap.getProperty(frame, "scaleX"));
    gsap.set(media, { scaleX: 1 / Math.max(scale, 0.001) });
  };

  gsap.set(left, { x: offset });
  gsap.set(right, { x: -offset });
  gsap.set(frame, { scaleX: 0.001 });
  counterScale();

  const tl = gsap.timeline();

  // 1. Le prénom monte lettre par lettre.
  tl.fromTo(
    letters,
    { yPercent: 110, autoAlpha: 1 },
    { yPercent: 0, duration: 0.9, stagger: 0.055, ease: "expo.out" },
  );

  // 2. Les deux mots s'écartent et l'image s'ouvre entre eux.
  const open = { duration: 1.1, ease: "expo.inOut" };
  // La première photo s'ouvre en silence : les sons commencent avec le défilement.
  tl.call(show, [0], "+=0.2");
  tl.set(frame, { autoAlpha: 1 }, "<");
  tl.to([left, right], { x: 0, ...open }, "<");
  tl.to(frame, { scaleX: 1, onUpdate: counterScale, ...open }, "<");

  // 3 et 4. Les photos défilent puis s'arrêtent sur le portrait.
  const at = tl.duration();
  tl.call(runSequence, [], at);

  // 5. La navbar descend, le bas de page monte.
  tl.call(onReveal, [], at + duration + 0.6);
  const reveal = { y: 0, autoAlpha: 1, duration: 1, stagger: 0.09, ease: "expo.out" };
  tl.fromTo(fromTop, { y: -48, autoAlpha: 0 }, reveal, at + duration + 0.6);
  tl.fromTo(fromBottom, { y: 48, autoAlpha: 0 }, reveal, at + duration + 0.6);

  return stop;
}
