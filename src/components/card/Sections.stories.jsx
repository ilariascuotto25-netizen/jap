import { Section, RadicalTile, WordCard } from "./Sections.jsx";
import { figma } from "../../stories/figma.js";

// Sample data from the real cards (学, 来, 二)
const GAKU_RADICALS = [{ radical: "冖", meaning: "wa-shaped crown" }, { radical: "子", meaning: "child, sign of the rat" }, { radical: "⺌/⺍", meaning: "little, small" }];
const RAI_RADICALS = [{ radical: "｜", meaning: "" }, { radical: "二", meaning: "two" }, { radical: "亠", meaning: "kettle lid" }, { radical: "木", meaning: "tree, wood" }, { radical: "米", meaning: "rice, USA" }];
const NI_WORDS = [
  { id: 0, w: "二", r: "に", m: "two; 2", level: "N5" }, { id: 9, w: "二人", r: "ふたり", m: "two persons; two people; pair", level: "N5" },
  { id: 17, w: "二つ", r: "ふたつ", m: "two", level: "N5" }, { id: 18, w: "二日", r: "ふつか", m: "2nd day of the month", level: "N5" },
  { id: 28, w: "二十歳", r: "はたち", m: "20 years old", level: "N5" },
];

const Radicals = ({ radicals, open }) => (
  <Section title="Radicals" count={radicals.length} cls="radicals" defaultOpen={open} peek={radicals.map(r => r.radical).join("  ")}>
    {radicals.map((r, i) => <RadicalTile key={i} {...r} />)}</Section>
);
const Vocabulary = ({ words, open }) => (
  <Section title="Vocabulary" count={words.length} cls="vocab" defaultOpen={open}
    peek={words.length ? <>{words.slice(0, 3).map(v => v.w).join(" · ")}{words.length > 3 && <span className="sec-more">{`+${words.length - 3} more`}</span>}</> : null}>
    {words.length ? words.map(v => <WordCard key={v.id} word={v} onOpen={() => {}} />)
      : <div className="vempty" style={{ display: "flex" }}><img src="/img/notebook.jpg" alt="" width="120" height="120" />
          <p className="ve-title">No N5 words yet</p><p className="ve-sub">This kanji has words at N4.</p></div>}</Section>
);

export default {
  title: "Card/Section",
  component: Section,
  decorators: [S => <div className="sections"><S /></div>],
  parameters: { docs: { description: { component: "Radicals and Vocabulary on the kanji card. Closed: a tinted row with the title, a count pill and a peek at what's inside. Open: a plain label over the content. Tap the row to see the open/close animation." } } },
};

export const RadicalsClosed = { parameters: figma("190:628"), render: () => <Radicals radicals={GAKU_RADICALS} /> };
export const RadicalsOpen = { parameters: figma("190:685"), render: () => <Radicals radicals={GAKU_RADICALS} open /> };
export const ManyRadicals = { parameters: figma("454:1949"), name: "Radicals open, five (来)", render: () => <Radicals radicals={RAI_RADICALS} open /> };
export const VocabularyClosed = { parameters: figma("190:628"), render: () => <Vocabulary words={NI_WORDS} /> };
export const VocabularyOpen = { parameters: figma("190:685"), render: () => <Vocabulary words={NI_WORDS} open /> };
export const VocabularyEmpty = { parameters: figma("376:1971"), name: "Vocabulary open, no words at this level", render: () => <Vocabulary words={[]} open /> };
export const BothClosed = { parameters: figma("190:628"), name: "Both closed, as a card opens", render: () => <><Radicals radicals={GAKU_RADICALS} /><Vocabulary words={NI_WORDS} /></> };
