import { Furigana, GrammarTint, PhraseJa, SheetWord } from "./furigana.jsx";
import { PhraseRow } from "./PhraseRow.jsx";
import ni from "../../data/N5/cards/二.json";

const big = { fontSize: 26, fontWeight: 500, lineHeight: 2.35 };

export default {
  title: "Japanese text",
  parameters: { bodyClass: "card-page", docs: { description: { component: "How Japanese is set: furigana over kanji, grammar tints (verbs mint, particles amber), and phrases where each word with its own entry is tappable. Data from the 二 card." } } },
};

export const Furi = { name: "Furigana", render: () => <p className="sheet-word" lang="ja" style={big}><Furigana segs={[{ text: "来", reading: "らい" }, { text: "月", reading: "げつ" }]} /></p> };
export const Tints = { name: "Grammar tints", render: () => <p lang="ja" style={{ fontSize: 22 }}><GrammarTint kind="vb">なります</GrammarTint> · <GrammarTint kind="pt">は</GrammarTint> · <GrammarTint kind="pt">の</GrammarTint></p> };
export const Phrase = { name: "Phrase, tappable words", parameters: { sheet: "card" }, render: () => <div className="sheet is-phrase" style={{ position: "static", display: "block" }}><p className="sheet-word" lang="ja"><SheetWord w={ni.words[34]} id={34} onWord={() => {}} /></p></div> };
export const PhrasePlain = { name: "Phrase in a list (plain, tinted)", render: () => <p lang="ja" style={{ fontSize: 17 }}><PhraseJa p={ni.words[34]} /></p> };
export const Row = { name: "Phrase row", render: () => <div className="ph-sheet-list"><ul className="phrases"><PhraseRow id={29} phrase={ni.words[29]} onOpen={() => {}} /><PhraseRow id={34} phrase={ni.words[34]} onOpen={() => {}} /></ul></div> };
