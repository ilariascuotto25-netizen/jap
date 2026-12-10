// Fake saved progress for stories: the first n N5 kanji learned, the first `seen` opened, continuing at `at`.
import index from "../data/index.json";
import { encode } from "../lib/transfer.js";

export const N5 = index.decks.N5;
export function progress({ learned = 0, seen = learned, at = null } = {}) {
  const s = { "quiz:sound": "0" };
  N5.slice(0, seen).forEach(k => { s["seen:" + k] = "1"; });
  N5.slice(0, learned).forEach(k => { s["learned:" + k] = "1"; });
  if (at) { s["last:N5"] = at; s["lastat:N5"] = String(Date.now() - 3600e3); }
  return s;
}
// A Sync link's code, as another device would make it
export function syncCode({ learned = 0, seen = learned, last = -1 }) {
  return encode([{ level: "N5", kanji: N5, learned: N5.map((_, i) => i < learned), seen: N5.map((_, i) => i < seen), last, at: Date.now() }]);
}
// Open the page as if from a Sync link (#t=…)
export const withSyncLink = code => () => { history.replaceState(null, "", location.pathname + location.search + "#t=" + code); };
