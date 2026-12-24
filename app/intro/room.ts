export type Room = {
  /** Volume de la salle : 0 = aucune résonance. */
  level: number;
  /** Durée de la traîne, en secondes. */
  duration: number;
  /** Retard avant que la salle réponde, en secondes : plus c'est long, plus elle paraît grande. */
  distance: number;
  /** Fréquence de coupure en Hz : plus c'est bas, plus c'est sourd. */
  tone: number;
};

/**
 * Réponse d'une salle pour un canal : un bruit diffus qui s'éteint, sans
 * répétition distincte. Le tirage est fixe, donc le son est toujours le même.
 */
export function createRoomImpulse(rate: number, room: Room, channel: number) {
  const start = Math.round(room.distance * rate);
  const length = Math.round(room.duration * rate);
  const impulse = new Float32Array(start + length);
  const smoothing = 1 - Math.exp((-2 * Math.PI * room.tone) / rate);
  let seed = 1234 + channel * 5678;
  let a = 0;
  let b = 0;
  let energy = 0;

  for (let i = 0; i < length; i++) {
    seed = (seed * 16807) % 2147483647;
    const noise = (seed / 2147483647) * 2 - 1;
    // Deux filtres à la suite pour arrondir le son.
    a += (noise - a) * smoothing;
    b += (a - b) * smoothing;
    const time = i / rate;
    const attack = Math.min(1, time / 0.03); // arrivée douce, sans claquement
    const decay = Math.exp((-6.9 * time) / room.duration); // -60 dB à la fin
    const value = b * attack * decay;
    impulse[start + i] = value;
    energy += value * value;
  }

  const gain = room.level / Math.sqrt(energy);
  return impulse.map((value) => value * gain);
}
