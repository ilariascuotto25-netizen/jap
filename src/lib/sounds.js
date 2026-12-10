// Quiz feedback: synthesized sounds (no audio files). Sound can be muted from the quiz setup.
import { get } from "./storage.js";

let actx = null;
export const soundOn = () => get("quiz:sound") !== "0";
function tone(freq, at, dur, vol = .16, type = "sine") {
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .05);
}
export function sound(kind) {
  if (!soundOn()) return;
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch { return; }
  if (kind === "right") { tone(880, 0, .18); tone(1318.5, .07, .32); }                       // A5 → E6: a bright two-note chime
  else if (kind === "perfect") [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * .09, i === 3 ? .7 : .25, .14));   // C major arpeggio
  else if (kind === "match") tone(1046.5, 0, .2, .12);
}
