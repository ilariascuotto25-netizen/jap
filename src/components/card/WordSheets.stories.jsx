import { useEffect, useState } from "react";
import { WordSheets, useWordSheets, ColourKey } from "./WordSheets.jsx";
import { StrokeSheet } from "./StrokeOrder.jsx";
import ni from "../../data/N5/cards/二.json";
import gaku from "../../data/N5/cards/学.json";

// The slide-ups open as real modal dialogs, as in the app. Close one (×, Esc, the backdrop, or drag it down) and
// tap "Open again" to bring it back.
function Sheets({ open, list = false }) {
  const s = useWordSheets(ni.words);
  const go = () => { s.setSheet(open); s.setListOpen(list); };
  useEffect(go, []);
  return <><button type="button" className="q-btn secondary" onClick={go}>Open again</button><WordSheets s={s} /></>;
}

export default {
  title: "Slide-ups/Word and phrases",
  component: WordSheets,
  parameters: { frame: "none", docs: { description: { component: "The word slide-up, its Phrases list, and a phrase with furigana, grammar tints and the colour key. Data from the 二 card." } } },
};

export const Word = { name: "Word (二十歳)", render: () => <Sheets open={{ id: 28, parent: null, listWord: null }} /> };
export const PhrasesList = { name: "Phrases list", render: () => <Sheets open={{ id: 28, parent: null, listWord: null }} list /> };
export const Phrase = { name: "Phrase, two lines", render: () => <Sheets open={{ id: 34, parent: null, listWord: 28 }} /> };
export const PhraseShort = { name: "Phrase, one line", render: () => <Sheets open={{ id: 29, parent: null, listWord: 28 }} /> };
export const WordFromPhrase = { name: "Word opened from a phrase", render: () => <Sheets open={{ id: 30, parent: 34, listWord: 28 }} /> };
export const PhraseNoKey = { name: "Phrase, colour key closed", parameters: { storage: { "colourkey:closed": "1" } }, render: () => <Sheets open={{ id: 34, parent: null, listWord: 28 }} /> };

export const Key = { name: "Colour key on its own", parameters: { frame: "card" }, render: () => <div className="sheet" style={{ position: "static", display: "block" }}><ColourKey id="ck-demo" onClose={() => {}} /></div> };

export const StrokeOrder = { name: "Stroke order (学, 8 strokes)", render: () => <StrokeDemo c={gaku} /> };
export const StrokeOrderShort = { name: "Stroke order (二, 2 strokes)", render: () => <StrokeDemo c={ni} /> };

function StrokeDemo({ c }) {
  const [open, setOpen] = useState(true);
  return <><button type="button" className="q-btn secondary" onClick={() => setOpen(true)}>Open again</button>
    <StrokeSheet kanji={c.kanji} strokes={c.strokes} open={open} onClose={() => setOpen(false)} /></>;
}
