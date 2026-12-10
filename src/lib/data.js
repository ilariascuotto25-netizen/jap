// Data written by export_react.py. The home page, deck lists and credits are small and bundled with the app;
// each kanji card and the quiz data load on first use (and stay cached for offline use).
import index from "../data/index.json";
import credits from "../data/credits.json";

const decks = import.meta.glob("../data/*/deck.json", { eager: true, import: "default" });
const cards = import.meta.glob("../data/*/cards/*.json", { import: "default" });
const quizzes = import.meta.glob("../data/*/quiz.json", { import: "default" });

export { index, credits };
export const deckData = level => decks[`../data/${level}/deck.json`] || null;
export const loadCard = (level, kanji) => (cards[`../data/${level}/cards/${kanji}.json`] || (() => Promise.resolve(null)))();
export const loadQuiz = level => (quizzes[`../data/${level}/quiz.json`] || (() => Promise.resolve(null)))();

// Data as a cached promise for React's use(): something loaded once shows at once the next time
const cache = new Map();
function resource(key, load) {
  if (!cache.has(key)) {
    const p = load();
    p.then(v => { p.status = "fulfilled"; p.value = v; }, e => { p.status = "rejected"; p.reason = e; });
    cache.set(key, p);
  }
  return cache.get(key);
}
export const cardResource = (level, kanji) => resource("card/" + level + "/" + kanji, () => loadCard(level, kanji));
export const quizResource = level => resource("quiz/" + level, () => loadQuiz(level));
