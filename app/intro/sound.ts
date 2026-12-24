import { CLICKS, DEFAULT_CLICK } from "./config";
import { createRoomImpulse, type Room } from "./room";

// Choix du visiteur, partagé par toutes les sections.
const STORAGE_KEY = "sound";
const listeners = new Set<() => void>();
let soundOn = false;

export const isSoundOn = () => soundOn;

let audio: AudioContext | undefined;

/**
 * Le lecteur audio de tout le site. Sur iPhone, il ne démarre que pendant un
 * vrai toucher (pas un glissement) : partagé, il est débloqué partout dès « Entrer ».
 */
export function getAudio() {
  if (audio) return audio;
  const created = new AudioContext();
  audio = created;
  // iOS coupe parfois le son (appel, changement d'app) : le toucher suivant le relance.
  const wake = () => {
    if (soundOn && created.state !== "running") void created.resume().catch(() => {});
  };
  ["touchend", "click", "keydown"].forEach((name) =>
    window.addEventListener(name, wake, { passive: true }),
  );
  return created;
}

/** Change le réglage et le retient pour la prochaine visite. */
export function setSoundOn(value: boolean) {
  soundOn = value;
  // Appelé pendant un clic : c'est le moment où le navigateur accepte de lancer le son.
  if (value) void getAudio().resume().catch(() => {});
  try {
    localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
  } catch {
    // Stockage indisponible (navigation privée) : le réglage vaut pour cette visite.
  }
  listeners.forEach((listener) => listener());
}

/** Vrai si le visiteur avait coupé le son lors d'une visite précédente. */
export function wasSoundTurnedOff() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}

export function subscribeToSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Son des photos, ou celui demandé dans l'adresse (?son=1). */
export function getClick() {
  const param = new URLSearchParams(window.location.search).get("son") ?? "";
  return CLICKS[param] ?? CLICKS[DEFAULT_CLICK];
}

export type Sound = {
  /** `when` : instant précis sur l'horloge audio (ctx.currentTime). */
  play: (when?: number) => void;
  /** Coupe le son, même déjà programmé, et libère ce qu'il utilisait. */
  stop: () => void;
};

/** Crée la salle et renvoie l'entrée où brancher les sons. */
function createRoom(ctx: AudioContext, room: Room, output: AudioNode) {
  const rate = ctx.sampleRate;
  const channels = [0, 1].map((channel) => createRoomImpulse(rate, room, channel));
  const buffer = ctx.createBuffer(2, channels[0].length, rate);
  channels.forEach((data, channel) => buffer.copyToChannel(data, channel));
  const convolver = new ConvolverNode(ctx, { buffer, disableNormalization: true });
  convolver.connect(output);
  return convolver;
}

/** Charge un son et saute ce qui précède son attaque, pour caler sur l'image. */
export async function loadSound(
  ctx: AudioContext,
  url: string,
  volume = 1,
  room?: Room,
  /** Faux : joue le fichier depuis le début (son qui enfle, par exemple). */
  align = true,
): Promise<Sound> {
  try {
    const data = await (await fetch(url)).arrayBuffer();
    const buffer = await ctx.decodeAudioData(data);
    const samples = buffer.getChannelData(0);
    let peak = 0;
    for (const v of samples) peak = Math.max(peak, Math.abs(v));
    // Attaque principale : moitié du volume maximal, pour ignorer un petit
    // clic qui la précéderait. On garde 2 ms avant, pour ne pas la couper.
    const start = samples.findIndex((v) => Math.abs(v) > peak * 0.5);
    const offset = align ? Math.max(0, start / buffer.sampleRate - 0.002) : 0;

    const output = ctx.createGain();
    output.connect(ctx.destination);
    const roomInput = room ? createRoom(ctx, room, output) : undefined;
    let previous: GainNode | undefined;

    return {
      play(when = 0) {
        if (ctx.state !== "running") return;
        const at = Math.max(when, ctx.currentTime);
        // Le son précédent s'efface : ils ne s'empilent pas quand ça va vite.
        previous?.gain.setValueAtTime(volume, at);
        previous?.gain.linearRampToValueAtTime(0, at + 0.03);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.value = volume;
        source.connect(gain).connect(output);
        if (roomInput) gain.connect(roomInput);
        source.start(at, offset);
        previous = gain;
      },
      stop: () => output.disconnect(),
    };
  } catch {
    // Un son manquant ne doit jamais bloquer l'intro.
    return { play() {}, stop() {} };
  }
}
