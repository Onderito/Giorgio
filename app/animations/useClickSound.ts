"use client";

import { useEffect, useRef } from "react";
import { ROOM } from "../intro/config";
import { getAudio, getClick, isSoundOn, loadSound, type Sound } from "../intro/sound";

/** Écart minimal entre deux sons (s) : évite la rafale quand on scrolle vite. */
const MIN_INTERVAL = 0.07;

/** `volume` : par rapport au son d'origine. `url` : le cran des photos par défaut. Son joué à la demande, en dehors de l'intro. Muet si le visiteur a choisi « Sans le son ». */
export function useClickSound(volume: number, url?: string) {
  const playRef = useRef<() => void>(() => {});

  useEffect(() => {
    const audio = getAudio();
    let closed = false;
    let waking = false;
    let sound: Sound | undefined;
    let lastPlayed = -Infinity;
    const click = url ? { url, volume: 1 } : getClick();
    void loadSound(audio, click.url, click.volume * volume, ROOM, !url).then((loaded) => {
      if (closed) loaded.stop();
      else sound = loaded;
    });

    playRef.current = () => {
      if (!isSoundOn()) return;
      const now = performance.now() / 1000;
      if (now - lastPlayed < MIN_INTERVAL) return;
      lastPlayed = now;
      if (audio.state === "running") return sound?.play();
      // Lecteur en pause : on le relance, sans empiler les sons en attente.
      if (waking) return;
      waking = true;
      const asked = performance.now();
      audio
        .resume()
        .then(() => {
          if (performance.now() - asked < 300) sound?.play();
        })
        .catch(() => {})
        .finally(() => {
          waking = false;
        });
    };

    return () => {
      playRef.current = () => {};
      closed = true;
      sound?.stop();
    };
  }, [volume, url]);

  return playRef;
}
