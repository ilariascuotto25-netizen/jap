import { useMemo } from "react";
import Page from "../components/Page.jsx";
import HeroCard from "../components/HeroCard.jsx";
import NotFound from "./NotFound.jsx";
import { deckData } from "../lib/data.js";
import { isLearned } from "../lib/storage.js";
import { RoundButton } from "../components/ui/RoundButton.jsx";
import { DeckCard, ModuleSoon } from "../components/home/DeckCard.jsx";

// A level's sections: only Kanji exists so far
const SECTIONS = [["kanji", "字", "Kanji", null], ["grammar", "は", "Grammar", "Particles and sentence patterns"],
                  ["vocabulary", "人間", "Vocabulary", "Words by topic"], ["conversation", "^_^", "Conversation", "Role-play with an AI partner"]];

// e.g. "N5 JLPT": a hero card with Start, the Kanji card (opens the deck page) and the modules coming soon
export default function Level({ level }) {
  const deck = deckData(level);
  const learned = useMemo(() => deck ? deck.kanji.filter(x => isLearned(x.k)).length : 0, [deck]);
  if (!deck) return <NotFound />;
  const n = deck.kanji.length;
  return (
    <Page sheet="level" title={`${level} JLPT · Manabi 学び`} bodyClass="deck-page main-page level-page">
      <main>
        <header className="deck-head"><div className="deck-title"><RoundButton kind="back" to="/index.html" aria-label="Back to all levels" /><h1>{level} JLPT</h1></div></header>
        <HeroCard title={`Your first ${n} kanji`} text="The building blocks of everyday Japanese." img="/img/brush-ink.jpg"
                  alt="Brush painting of a calligraphy brush and an ink stroke" cta="Start" to={`/${level}/index.html`} artCls="plain" />
        <section className="levels" aria-labelledby="modules-h"><h2 id="modules-h">Study modules</h2>
          <nav className="decks" aria-label={`${level} study modules`}>
            <DeckCard to={`/${level}/index.html`} data-section="kanji" glyph="字" title="Kanji" learned={learned} meta={`${n.toLocaleString("en")} kanji`} />
          </nav>
          <div className="modules-soon">
            {SECTIONS.slice(1).map(([key, glyph, title, desc]) => (
              <ModuleSoon key={key} glyph={glyph} title={title} desc={desc} ai={key === "conversation"} />
            ))}
          </div>
        </section>
      </main>
    </Page>
  );
}
