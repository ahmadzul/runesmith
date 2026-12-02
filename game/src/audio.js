// Tiny synthesized sound effects: a forge clang, a crit chime, a hurt thud and the
// end-of-run stingers, all WebAudio oscillators and noise — no audio files to load.
// In screenshot mode (and before the first user gesture) the module stays silent.

export function createAudio(enabled) {
  let context = null;

  function ensureContext() {
    if (!enabled) return null;
    if (context === null) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return null;
      context = new AudioContextCtor();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freqFrom, freqTo, seconds, type, gainPeak, delay = 0) {
    const ac = ensureContext();
    if (ac === null) return;
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
    gain.gain.setValueAtTime(gainPeak, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    /** The player picked a rune: a short bright tick. */
    pick() {
      tone(660, 520, 0.06, 'triangle', 0.08);
    },
    /** A word is forged: hammer on anvil — noise burst plus a metallic ring. */
    cast(crit) {
      tone(crit ? 320 : 220, 90, 0.16, 'square', 0.12);
      tone(1240, 1180, 0.22, 'sine', 0.1, 0.01);
      if (crit) tone(1760, 1560, 0.3, 'sine', 0.1, 0.06);
    },
    /** An invalid word: a dull buzz. */
    invalid() {
      tone(140, 110, 0.14, 'sawtooth', 0.07);
    },
    /** The monster's strike lands. */
    hurt() {
      tone(180, 55, 0.22, 'triangle', 0.16);
    },
    /** A wave falls. */
    waveClear() {
      tone(520, 780, 0.16, 'triangle', 0.1);
      tone(780, 1040, 0.2, 'triangle', 0.1, 0.1);
    },
    /** Victory fanfare / defeat toll. */
    end(won) {
      if (won) {
        tone(523, 523, 0.16, 'triangle', 0.12);
        tone(659, 659, 0.16, 'triangle', 0.12, 0.14);
        tone(784, 1046, 0.34, 'triangle', 0.12, 0.28);
      } else {
        tone(220, 110, 0.6, 'sine', 0.14);
      }
    },
  };
}
