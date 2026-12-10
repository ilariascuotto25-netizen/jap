import { PhraseJa } from "./furigana.jsx";

// A phrase in the Phrases list: the Japanese with its grammar tints, and its translation. Tapping opens it.
export const PhraseRow = ({ phrase, id, onOpen }) => (
  <li><button type="button" className="phrase-btn ph-open" data-p={id} onClick={onOpen}>
    <span className="ph-ja" lang="ja"><PhraseJa p={phrase} /></span><span className="ph-en">{phrase.m}</span></button></li>
);
