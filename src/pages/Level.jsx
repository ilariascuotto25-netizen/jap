import { useMemo } from "react";
import { Link } from "react-router";
import Page from "../components/Page.jsx";
import HeroCard from "../components/HeroCard.jsx";
import NotFound from "./NotFound.jsx";
import { AiTag, BackIcon, ChevronRight } from "../components/icons.jsx";
import { deckData } from "../lib/data.js";
import { isLearned } from "../lib/storage.js";

// A level's sections: only Kanji exists so far
const SECTIONS = [["kanji", "字", "Kanji", null], ["grammar", "は", "Grammar", "Particles and sentence patterns"],
                  ["vocabulary", "人間", "Vocabulary", "Words by topic"], ["conversation", "^_^", "Conversation", "Role-play with an AI partner"]];

const Tile = ({ glyph }) => (
  <span className={"dc-level" + (glyph.length > 1 ? " dc-level-small" : " dc-level-glyph")} lang="ja" aria-hidden="true">{glyph}</span>
);

// e.g. "N5 JLPT": a hero card with Start, the Kanji card (opens the deck page) and the modules coming soon
export default function Level({ level }) {
  const deck = deckData(level);
  const learned = useMemo(() => deck ? deck.kanji.filter(x => isLearned(x.k)).length : 0, [deck]);
  if (!deck) return <NotFound />;
  const n = deck.kanji.length;
  return (
    <Page sheet="level" title={`${level} JLPT · Manabi 学び`} bodyClass="deck-page main-page level-page">
      <main>
        <header className="deck-head"><div className="deck-title"><Link className="nav-btn back-btn" to="/index.html" aria-label="Back to all levels"><BackIcon /></Link><h1>{level} JLPT</h1></div></header>
        <HeroCard title={`Your first ${n} kanji`} text="Everyday words, numbers, days, and places." img="/img/brush-ink.jpg"
                  alt="Brush painting of a calligraphy brush and an ink stroke" cta="Start" to={`/${level}/index.html`} artCls="plain" />
        <section className="levels" aria-labelledby="modules-h"><h2 id="modules-h">Study modules</h2>
          <nav className="decks" aria-label={`${level} study modules`}>
            <Link className="deck-card" to={`/${level}/index.html`} data-section="kanji"><Tile glyph="字" /><span className="dc-body">
              <span className="dc-head"><span className="dc-title">Kanji</span><span className="tag tag-learned">{learned} learned</span></span>
              <span className="dc-meta">{n.toLocaleString("en")} kanji</span></span><ChevronRight /></Link>
          </nav>
          <div className="modules-soon">
            {SECTIONS.slice(1).map(([key, glyph, title, desc]) => (
              <div className="ms-row" aria-disabled="true" key={key}><Tile glyph={glyph} /><div className="ms-body">
                <div className="ms-head"><p className="ms-title">{title}</p>{key === "conversation" && <AiTag off />}</div>
                <p className="ms-desc">{desc}</p></div><span className="tag tag-soon">Coming soon</span></div>
            ))}
          </div>
        </section>
      </main>
    </Page>
  );
}
