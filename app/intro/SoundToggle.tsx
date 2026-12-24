"use client";

import { useSyncExternalStore } from "react";
import { isSoundOn, setSoundOn, subscribeToSound } from "./sound";

export default function SoundToggle({ className }: { className?: string }) {
  const on = useSyncExternalStore(subscribeToSound, isSoundOn, () => false);

  return (
    <button
      type="button"
      data-from-top
      onClick={() => setSoundOn(!on)}
      className={`cursor-pointer text-left uppercase ${className ?? ""}`}
    >
      Sound {on ? "on" : "off"}
    </button>
  );
}
