import { expect } from "@playwright/test";

export async function instrumentAudio(context) {
  await context.addInitScript(() => {
    const NativeContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!NativeContext) return;
    const evidence = { contexts: 0, starts: 0, cancellations: 0, peak: 0 };
    globalThis.audioEvidence = evidence;
    globalThis.AudioContext = class extends NativeContext {
      constructor() {
        super();
        evidence.context = this;
        evidence.contexts++;
      }
      createGain() {
        const gain = super.createGain();
        const connect = gain.connect.bind(gain);
        gain.connect = (destination, ...ports) => {
          if (destination !== this.destination) return connect(destination, ...ports);
          const analyser = this.createAnalyser();
          analyser.fftSize = 256;
          connect(analyser);
          analyser.connect(destination);
          const samples = new Float32Array(analyser.fftSize);
          const sample = () => {
            analyser.getFloatTimeDomainData(samples);
            for (const value of samples) evidence.peak = Math.max(evidence.peak, Math.abs(value));
            requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
          return destination;
        };
        return gain;
      }
      createOscillator() {
        const oscillator = super.createOscillator();
        const start = oscillator.start.bind(oscillator);
        const stop = oscillator.stop.bind(oscillator);
        oscillator.start = (...args) => { evidence.starts++; return start(...args); };
        oscillator.stop = (...args) => {
          if (!args.length) evidence.cancellations++;
          return stop(...args);
        };
        return oscillator;
      }
    };
  });
}

export const signal = page => page.evaluate(() => {
  const { contexts, starts, cancellations, peak, context } = window.audioEvidence;
  return { contexts, starts, cancellations, peak, state: context?.state };
});

export async function playAndMeasure(page, info, name, notes) {
  const previous = (await signal(page)).starts;
  await page.evaluate(() => { window.audioEvidence.peak = 0; });
  const control = page.getByRole("button", { name, exact: true });
  if (info.project.use.hasTouch) await control.tap();
  else await control.click();
  await expect.poll(async () => (await signal(page)).starts).toBe(previous + notes);
  await expect.poll(async () => (await signal(page)).peak).toBeGreaterThan(.006);
  return (await signal(page)).peak;
}
