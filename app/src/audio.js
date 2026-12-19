// One shared <audio> for recorded headwords + the device's Greek voice for any other word. Every play starts from a tap.
import { getState } from "./store";
let el = null, current = null, onEnd = null, rate = 1;
export function setRate(r) { rate = r; if (el) { el.defaultPlaybackRate = r; el.playbackRate = r; } }
export function play(url, done, { auto = false } = {}) {
  if (getState().settings.muted) { done && done(); return false; }   // sound switched off: nothing plays at all
  if (auto && getState().settings.silent) { done && done(); return false; }
  stopSpeech();
  if (!el) { el = new Audio(); el.preload = "auto"; window.__logosAudio = el; el.addEventListener("ended", () => { current = null; onEnd && onEnd(); }); }
  if (current === url && !el.paused) { el.pause(); current = null; onEnd && onEnd(); return false; }
  onEnd = done || null; current = url; el.src = url; el.defaultPlaybackRate = rate; el.playbackRate = rate;
  el.play().catch(() => { current = null; done && done(); });
  return true;
}
export const stop = () => { if (el) el.pause(); current = null; stopSpeech(); };
const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
const heVoice = () => (synth ? synth.getVoices().find((v) => /^el/i.test(v.lang)) : null);
export const canSpeak = () => !!synth;
function stopSpeech() { try { synth && synth.cancel(); } catch { /* ignore */ } }
// speak Greek with the device voice (polytonic marks reduced to the modern accent)
export function speak(text, done) {
  if (!synth || getState().settings.muted) { done && done(); return false; }
  if (el) el.pause();
  stopSpeech();
  const u = new SpeechSynthesisUtterance(text.normalize("NFD").replace(/[\u0313\u0314\u0345]/g, "").replace(/[\u0300\u0342]/g, "\u0301").normalize("NFC"));
  u.lang = "el-GR"; const v = heVoice(); if (v) u.voice = v; u.rate = 0.85;
  u.onend = u.onerror = () => done && done();
  synth.speak(u); return true;
}
