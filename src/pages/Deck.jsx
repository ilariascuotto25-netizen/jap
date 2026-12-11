import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import NotFound from "./NotFound.jsx";
import { deckData } from "../lib/data.js";
import { get, put } from "../lib/storage.js";
import { RoundButton } from "../components/ui/RoundButton.jsx";
import ViewTabs from "../components/deck/ViewTabs.jsx";
import LearnedBar from "../components/deck/LearnedBar.jsx";
import { DeckAction } from "../components/deck/DeckAction.jsx";
import { KanjiRow, KanjiTile } from "../components/deck/KanjiItem.jsx";
import useViewGlide from "../hooks/useViewGlide.js";

// Deck page: title with List/Grid tabs, where you left off, how many are learned, every kanji
export default function Deck({ level }) {
  const deck = deckData(level);
  const [view, setView] = useState(() => get("view:" + level) === "grid" ? "grid" : "list");
  const glide = useViewGlide(view);
  const state = useMemo(() => {
    if (!deck) return null;
    const last = get("last:" + level), learned = new Set(), read = new Set();
    for (const { k } of deck.kanji) {
      if (get("learned:" + k) === "1") learned.add(k);
      if (learned.has(k) || get("seen:" + k) === "1") read.add(k);
    }
    return { last: deck.kanji.some(x => x.k === last) ? last : null, learned, read };
  }, [deck, level]);
  if (!deck) return <NotFound />;

  const total = deck.kanji.length, n = state.learned.size, next = Math.min(total, (Math.floor(n / 10) + 1) * 10);
  const first = deck.kanji[0].k;
  const choose = v => { if (v !== view) glide(); setView(v); put("view:" + level, v); };
  const item = k => ({ level, kanji: k, learned: state.learned.has(k), read: state.read.has(k), current: k === state.last });
  return (
    <Page sheet="deck" title={`${level} kanji`} bodyClass="deck-page">
      <main>
        <header className="deck-head"><div className="deck-title"><RoundButton kind="back" to={`/${level}/level.html`} aria-label={`Back to ${level} JLPT`} /><h1>{level} kanji</h1></div>
          <ViewTabs view={view} onChoose={choose} /></header>
        <div className="deck-bars"><LearnedBar id="deck-learned" label="Learned" total={total} n={n} fillCls="learned-fill" />
          <p className="deck-hint" id="deck-hint">{n >= total ? "Every kanji in this deck is learned!" : `${next - n} more to your ${n < 10 ? "first" : "next"} milestone (${next})`}</p></div>
        <div className="deck-actions">
          <DeckAction primary id="continue-btn" to={`/${level}/${state.last || first}.html`}>{state.last ? "Continue · " + state.last : "Start · " + first}</DeckAction>
          <DeckAction id="quiz-btn" to={`/${level}/quiz.html`}>Quiz</DeckAction></div>
        <div className="deck-list" id="view-list" role="tabpanel" aria-labelledby="tab-list" hidden={view !== "list"}>
          {deck.kanji.map(({ k, m2 }) => <KanjiRow key={k} {...item(k)} meaning={m2} />)}
        </div>
        <div className="deck-grid" id="view-grid" role="tabpanel" aria-labelledby="tab-grid" hidden={view !== "grid"}>
          {deck.kanji.map(({ k, m }) => <KanjiTile key={k} {...item(k)} meaning={m} />)}
        </div>
      </main>
    </Page>
  );
}
