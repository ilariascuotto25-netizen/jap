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
