"use client";

import { useEffect, useRef } from "react";
import { ROOM } from "../intro/config";
import { getClick, isSoundOn, loadSound, type Sound } from "../intro/sound";

/** Écart minimal entre deux sons (s) : évite la rafale quand on scrolle vite. */
const MIN_INTERVAL = 0.07;

/** `volume` : par rapport au son d'origine. `url` : le cran des photos par défaut. Son joué à la demande, en dehors de l'intro. Muet si le visiteur a choisi « Sans le son ». */
export function useClickSound(volume: number, url?: string) {
  const playRef = useRef<() => void>(() => {});

  useEffect(() => {
    const audio = new AudioContext();
    let sound: Sound | undefined;
    let lastPlayed = -Infinity;
    const click = url ? { url, volume: 1 } : getClick();
    void loadSound(audio, click.url, click.volume * volume, ROOM, !url).then((loaded) => {
      sound = loaded;
    });

    playRef.current = () => {
      if (!isSoundOn()) return;
      const now = performance.now() / 1000;
      if (now - lastPlayed < MIN_INTERVAL) return;
      lastPlayed = now;
      if (audio.state === "running") sound?.play();
      else void audio.resume().then(() => sound?.play());
    };

    return () => {
      playRef.current = () => {};
      void audio.close();
    };
  }, [volume, url]);

  return playRef;
}
