"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { ROOM, SHUTTER, SHUTTER_VOLUME } from "../intro/config";
import { getAudio, getClick, loadSound, setSoundOn, wasSoundTurnedOff } from "../intro/sound";
import { createIntroTimeline } from "./introTimeline";

gsap.registerPlugin(useGSAP);

/** Charge et décode une image avant qu'elle soit animée. */
function preload(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => {});
}

export function useIntroAnimation(sources: string[]) {
  const rootRef = useRef<HTMLElement>(null);
  const startRef = useRef<(withSound: boolean) => void>(() => {});
  const [blocked, setBlocked] = useState(false);

  useGSAP(
    (_, contextSafe) => {
      // L'intro se joue toujours en haut de page, scroll bloqué jusqu'à la fin.
      const page = document.documentElement;
      const unlock = () => page.removeAttribute("data-intro");
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      page.setAttribute("data-intro", "");

      let cancelled = false;
      let started = false;
      let stop: (() => void) | undefined;
      const audio = getAudio();

      const clickSource = getClick();

      const assets = Promise.all([
        loadSound(audio, clickSource.url, clickSource.volume, ROOM),
        loadSound(audio, SHUTTER, SHUTTER_VOLUME),
        Promise.all(sources.map(preload)),
        document.fonts.ready,
      ]);

      // contextSafe : la timeline créée après le chargement sera bien nettoyée.
      const play = contextSafe!(
        ([click, shutter]: Awaited<typeof assets>) => {
          const root = rootRef.current;
          if (cancelled || started || !root) return;
          started = true;
          setBlocked(false);
          setSoundOn(audio.state === "running");

          stop = createIntroTimeline(root, {
            audio,
            click,
            shutter,
            onReveal: unlock,
          });
        },
      );

      startRef.current = (withSound) => {
        const ready = withSound ? audio.resume() : Promise.resolve();
        void Promise.all([assets, ready]).then(([loaded]) => play(loaded));
      };

      // Les navigateurs bloquent le son tant que le visiteur n'a pas cliqué.
      void assets.then(async (loaded) => {
        if (cancelled) return;
        // Son coupé lors d'une visite précédente : l'intro part directement, en silence.
        if (wasSoundTurnedOff()) {
          await audio.suspend();
          return play(loaded);
        }
        if (audio.state === "running") play(loaded);
        else setBlocked(true);
      });

      return () => {
        cancelled = true;
        unlock();
        stop?.();
        startRef.current = () => {};
        // Coupe les sons déjà programmés si on quitte la page pendant l'intro.
        void assets.then(([click, shutter]) => {
          click.stop();
          shutter.stop();
        });
      };
    },
    { scope: rootRef },
  );

  return {
    rootRef,
    blocked,
    start: (withSound: boolean) => startRef.current(withSound),
  };
}
