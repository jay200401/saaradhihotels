let ctx: AudioContext | null = null;

/**
 * Two-tone notification chime synthesised with the Web Audio API — no binary
 * asset to ship or load. Browsers block audio before any user gesture, so a
 * failure here (e.g. no interaction yet this tab) is swallowed silently.
 */
export function playChime() {
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;

    [{ freq: 880, start: 0 }, { freq: 1175, start: 0.14 }].forEach(({ freq, start }) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + start);
      gain.gain.linearRampToValueAtTime(0.22, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + 0.32);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(now + start);
      osc.stop(now + start + 0.34);
    });
  } catch {
    // audio not available (autoplay policy, unsupported browser, etc.) — non-critical
  }
}
