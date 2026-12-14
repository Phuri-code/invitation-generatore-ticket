/**
 * Synthesizes a gentle, original 28-second Khmer-inspired harp loop for the
 * demo invitation. No samples or third-party audio are used.
 * Run: node scripts/generate-audio.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SAMPLE_RATE = 22050;
const DURATION = 28;
const samples = new Int16Array(SAMPLE_RATE * DURATION);

const note = (semitoneFromC4) => 261.63 * 2 ** (semitoneFromC4 / 12);
// C major pentatonic with a soft Khmer flavour: C D F G A C
const scale = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21];

function pluck(startSeconds, midiOffset, velocity = 0.5) {
  const start = Math.floor(startSeconds * SAMPLE_RATE);
  const frequency = note(midiOffset + 12);
  const length = Math.min(Math.floor(2.8 * SAMPLE_RATE), samples.length - start);

  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const envelope = Math.exp(-2.6 * t) * (1 - Math.exp(-160 * t));
    const body =
      Math.sin(2 * Math.PI * frequency * t) * 0.62 +
      Math.sin(2 * Math.PI * frequency * 2 * t) * 0.22 +
      Math.sin(2 * Math.PI * frequency * 3 * t) * 0.1 +
      Math.sin(2 * Math.PI * frequency * 4.02 * t) * 0.04;
    samples[start + i] += body * envelope * velocity * 16000;
  }
}

function pad(startSeconds, durationSeconds, root) {
  const start = Math.floor(startSeconds * SAMPLE_RATE);
  const length = Math.min(Math.floor(durationSeconds * SAMPLE_RATE), samples.length - start);
  const frequencies = [root, root * 1.5, root * 2];

  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const fade = Math.min(1, t / 2.5, (durationSeconds - t) / 2.5);
    const swell = Math.sin(Math.PI * Math.min(1, t / durationSeconds)) ** 0.6;
    let value = 0;
    for (const frequency of frequencies) {
      value += Math.sin(2 * Math.PI * frequency * t + Math.sin(t * 0.7) * 0.08);
    }
    samples[start + i] += value * fade * swell * 420;
  }
}

// Chords: C — Am — F — G, two bars each.
const roots = [note(-12), note(-15), note(-17), note(-19)];
for (let section = 0; section < 4; section += 1) {
  pad(section * 7, 7, roots[section]);
}

// Sparse harp melody.
let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
for (let bar = 0; bar < 14; bar += 1) {
  const base = bar * 2;
  pluck(base, scale[Math.floor(random() * scale.length)], 0.5);
  pluck(base + 0.5, scale[Math.floor(random() * scale.length)], 0.3);
  if (bar % 2 === 0) pluck(base + 1, scale[Math.floor(random() * scale.length)], 0.38);
  if (bar % 4 === 3) {
    pluck(base + 1.5, scale[4 + Math.floor(random() * 6)], 0.28);
    pluck(base + 1.75, scale[5 + Math.floor(random() * 5)], 0.22);
  }
}

// Simple feedback delay for air.
const delaySamples = Math.floor(0.32 * SAMPLE_RATE);
for (let i = delaySamples; i < samples.length; i += 1) {
  samples[i] += Math.floor(samples[i - delaySamples] * 0.16);
}

// Normalise, fade edges for a clean loop.
let peak = 0;
for (let i = 0; i < samples.length; i += 1) peak = Math.max(peak, Math.abs(samples[i]));
const gain = peak > 0 ? 21000 / peak : 1;
const fade = Math.floor(0.05 * SAMPLE_RATE);
for (let i = 0; i < samples.length; i += 1) {
  let value = samples[i] * gain;
  if (i < fade) value *= i / fade;
  if (i > samples.length - fade) value *= (samples.length - i) / fade;
  samples[i] = Math.max(-32768, Math.min(32767, Math.round(value)));
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + samples.length * 2, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(SAMPLE_RATE, 24);
header.writeUInt32LE(SAMPLE_RATE * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(samples.length * 2, 40);

const output = join(process.cwd(), "public", "audio");
mkdirSync(output, { recursive: true });
const file = join(output, "khmer-dreams.wav");
writeFileSync(file, Buffer.concat([header, Buffer.from(samples.buffer)]));
console.log(`wrote ${file} (${(samples.length * 2 / 1024 / 1024).toFixed(1)} MB)`);
