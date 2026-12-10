// Play: the recorded clip when there is one (works on every device); otherwise the device's Japanese
// voice, if it has one. useJapaneseVoice marks <html> with "tts" when such a voice exists, so play buttons
// without a clip show only then (as on the static site).
import { useEffect } from "react";

const clip = typeof Audio !== "undefined" ? new Audio() : null;
let voice = null;
const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
const pick = () => {
  voice = synth ? synth.getVoices().find(v => /^ja/i.test(v.lang)) || null : null;
  document.documentElement.classList.toggle("tts", !!voice);
};

export function useJapaneseVoice() {
  useEffect(() => {
    pick();
    if (!synth) return;
    synth.addEventListener("voiceschanged", pick);
    return () => synth.removeEventListener("voiceschanged", pick);
  }, []);
}

export function speak(text) {
  if (!voice) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP"; u.voice = voice; u.rate = 0.9;
  synth.speak(u);
}

export function play(audio, say) {
  if (audio) { clip.src = audio; clip.play().catch(() => speak(say)); }
  else speak(say);
}

// A clip on its own, no voice fallback (quiz)
export function playClip(src) { clip.src = src; clip.play().catch(() => {}); }
