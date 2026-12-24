"""Génère public/sound-effect/pop-synth.wav, une petite bulle 100 % synthétique,
et pop-reverse-synth.wav, la même à l'envers.

Usage : python3 scripts/make-pop.py
"""
import math
import struct
import wave

RATE = 48000
LOW, HIGH = 300, 820  # la note monte de LOW à HIGH (Hz), comme une bulle qui se détache
RISE_MS, DECAY_MS = 55, 22
REVERSE_MS = 100  # durée gardée pour la version à l'envers

samples, phase = [0.0] * int(RATE * 0.003), 0.0
for n in range(int(RATE * 0.16)):
    ms = n * 1000 / RATE
    freq = LOW * (HIGH / LOW) ** min(1, ms / RISE_MS)
    phase += 2 * math.pi * freq / RATE
    level = min(1, ms / 3) * math.exp(-max(0, ms - 12) / DECAY_MS)
    samples.append((math.sin(phase) + 0.12 * math.sin(2 * phase)) * level)

peak = max(map(abs, samples))


def save(name, values):
    with wave.open(f"public/sound-effect/{name}.wav", "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes(b"".join(struct.pack("<h", int(v / peak * 0.8 * 32767)) for v in values))


save("pop-synth", samples)
# À l'envers, sans la fin presque inaudible : sinon le son partirait en retard.
save("pop-reverse-synth", samples[: int(RATE * REVERSE_MS / 1000)][::-1])
