import gsap from "gsap";
import { SWIPE } from "../works/config";

/** Distance (px) à partir de laquelle on décide du sens du geste. */
const DECIDE_AT = 6;
/** Seuls les derniers instants comptent pour la vitesse du doigt (ms). */
const SPEED_WINDOW = 80;

type SwipeOptions = {
  /** Distance en px entre deux photos. */
  getStep: () => number;
  /** Photo de départ. */
  start: number;
  /**
   * Position en photos, sans limite : 41.5 = entre la 41e et la 42e case.
   * `moving` est faux quand la photo est posée.
   */
  onMove: (position: number, moving: boolean) => void;
};

/**
 * Glissement sur le côté. Le pouce dessine un arc : un geste en biais compte
 * comme horizontal, seul un geste nettement vertical fait défiler la page.
 */
export function createSwipe(area: HTMLElement, { getStep, start, onMove }: SwipeOptions) {
  let position = start;
  let goal = start; // photo vers laquelle on va
  let step = getStep();
  let origin = { x: 0, y: 0 };
  let grabbed = 0; // position au moment où la photo suit le doigt
  let mode: "idle" | "waiting" | "drag" | "ignore" = "idle";
  let samples: { x: number; time: number }[] = [];
  let dragged = false;
  let glide: (() => void) | undefined;

  const stopGlide = () => {
    if (glide) gsap.ticker.remove(glide);
    glide = undefined;
  };

  /** Rejoint `goal` en partant à la vitesse du doigt (photos/s), sans dépasser. */
  const glideToGoal = (speed = 0) => {
    stopGlide();
    const from = position - goal;
    if (from === 0) return onMove(position, false);
    // Amorti critique : la raideur s'adapte pour garder la vitesse de départ.
    const toward = Math.max(0, -speed * Math.sign(from));
    const stiffness = gsap.utils.clamp(
      SWIPE.stiffness,
      SWIPE.stiffness * 2,
      toward / Math.abs(from),
    );
    const initial = -Math.sign(from) * Math.min(toward, stiffness * Math.abs(from));
    const slope = initial + stiffness * from;
    const startedAt = performance.now();

    glide = () => {
      const time = (performance.now() - startedAt) / 1000;
      const rest = (from + slope * time) * Math.exp(-stiffness * time);
      const done = Math.abs(rest) < 0.0005;
      position = done ? goal : goal + rest;
      onMove(position, !done);
      if (done) stopGlide();
    };
    gsap.ticker.add(glide);
  };

  const press = (x: number, y: number) => {
    origin = { x, y };
    mode = "waiting";
    dragged = false;
  };

  /** Renvoie vrai si le geste est pour la galerie. */
  const move = (x: number, y: number, time: number) => {
    if (mode === "waiting") {
      const dx = Math.abs(x - origin.x);
      const dy = Math.abs(y - origin.y);
      if (Math.hypot(dx, dy) < DECIDE_AT) return false;
      if (dx < dy * SWIPE.tilt) {
        mode = "ignore";
        return false;
      }
      mode = "drag";
      dragged = true;
      stopGlide();
      // On part du doigt là où il est : la photo ne saute pas.
      origin = { x, y };
      grabbed = position;
      samples = [];
    }
    if (mode !== "drag") return false;

    samples.push({ x, time });
    samples = samples.filter((sample) => time - sample.time <= SPEED_WINDOW);
    position = grabbed - (x - origin.x) / step;
    onMove(position, true);
    return true;
  };

  const release = (time: number) => {
    const wasDragging = mode === "drag";
    mode = "idle";
    if (!wasDragging) return;

    // Doigt immobile avant de lâcher : pas d'élan.
    const first = samples[0];
    const latest = samples[samples.length - 1];
    const held = time - latest.time > SPEED_WINDOW;
    const elapsed = held ? 0 : latest.time - first.time;
    const speed = elapsed > 0 ? -(latest.x - first.x) / elapsed : 0; // px/ms
    const direction = Math.sign(speed);
    const moved = position - goal;

    if (Math.abs(speed) < SWIPE.flick) goal = Math.round(position);
    // Un coup vif avance toujours d'une photo ; vers l'arrière, il annule le geste.
    else if (moved * direction >= 0) {
      const next = goal + direction;
      const passed = (position - next) * direction > 0;
      goal = passed ? Math.round(position + direction * 0.5) : next;
    }
    glideToGoal((speed * 1000) / step);
  };

  const onTouchStart = (event: TouchEvent) => {
    if (event.touches.length > 1) return release(event.timeStamp);
    press(event.touches[0].clientX, event.touches[0].clientY);
  };
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    // Bloque le défilement de la page pendant qu'on glisse sur le côté.
    if (move(touch.clientX, touch.clientY, event.timeStamp) && event.cancelable) {
      event.preventDefault();
    }
  };
  const onTouchEnd = (event: TouchEvent) => release(event.timeStamp);

  // Souris, dans une fenêtre étroite.
  const onMouseMove = (event: MouseEvent) => move(event.clientX, event.clientY, event.timeStamp);
  const onMouseUp = (event: MouseEvent) => {
    release(event.timeStamp);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  };
  const onMouseDown = (event: MouseEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    press(event.clientX, event.clientY);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  // Toucher un bord amène la photo voisine.
  const onClick = (event: MouseEvent) => {
    if (dragged) return;
    const side = event.clientX / window.innerWidth;
    if (side >= 0.15 && side <= 0.85) return;
    goal += side < 0.15 ? -1 : 1;
    glideToGoal();
  };

  let width = window.innerWidth;
  const onResize = () => {
    // Sur mobile, la barre du navigateur change la hauteur pendant le scroll : on l'ignore.
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    stopGlide();
    step = getStep();
    position = goal;
    onMove(position, false);
  };

  area.addEventListener("touchstart", onTouchStart, { passive: true });
  area.addEventListener("touchmove", onTouchMove, { passive: false });
  area.addEventListener("touchend", onTouchEnd);
  area.addEventListener("touchcancel", onTouchEnd);
  area.addEventListener("mousedown", onMouseDown);
  area.addEventListener("click", onClick);
  window.addEventListener("resize", onResize);
  onMove(position, false);

  return () => {
    stopGlide();
    area.removeEventListener("touchstart", onTouchStart);
    area.removeEventListener("touchmove", onTouchMove);
    area.removeEventListener("touchend", onTouchEnd);
    area.removeEventListener("touchcancel", onTouchEnd);
    area.removeEventListener("mousedown", onMouseDown);
    area.removeEventListener("click", onClick);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  };
}
