"""Génère public/sound-effect/tick-synth.wav : un cran sec de 8 ms, 100 % synthétique.

Usage : python3 scripts/make-tick.py
"""
import math
import struct
import wave

RATE = 48000
PITCH = 1.0  # 0.8 = plus grave, 1.2 = plus aigu
# (temps en ms, fréquence en Hz, volume) : la note plonge, puis remonte.
SWEEP = [
    (0.0, 1800, 0.0), (0.4, 1450, 0.9), (0.9, 1150, 0.95), (1.5, 850, 0.78),
    (2.3, 600, 0.78), (3.6, 430, 0.78), (4.8, 500, 0.98), (5.8, 740, 0.92),
    (6.6, 1050, 0.55), (7.2, 1250, 0.3), (8.0, 1250, 0.0),
]
BODY_HZ, BODY_LEVEL, BODY_DECAY_MS = 200, 0.28, 9  # corps grave qui s'éteint


def at(ms, column):
    for a, b in zip(SWEEP, SWEEP[1:]):
        if a[0] <= ms <= b[0]:
            t = (ms - a[0]) / (b[0] - a[0])
            return a[column] + (b[column] - a[column]) * t
    return SWEEP[-1][column]


samples, phase = [0.0] * int(RATE * 0.003), 0.0
for n in range(int(RATE * 0.05)):
    ms = n * 1000 / RATE
    phase += 2 * math.pi * at(ms, 1) * PITCH / RATE
    body = math.sin(2 * math.pi * BODY_HZ * PITCH * ms / 1000)
    body *= BODY_LEVEL * min(1, ms / 6) * math.exp(-max(0, ms - 6) / BODY_DECAY_MS)
    samples.append(math.sin(phase) * at(ms, 2) + body)

peak = max(map(abs, samples))
with wave.open("public/sound-effect/tick-synth.wav", "wb") as out:
    out.setnchannels(1)
    out.setsampwidth(2)
    out.setframerate(RATE)
    out.writeframes(b"".join(struct.pack("<h", int(s / peak * 0.8 * 32767)) for s in samples))
