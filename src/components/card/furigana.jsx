import { merge } from "../../lib/text.js";

// Words and phrases in the slide-ups: furigana as <ruby>, grammar tints (pt = particle, vb = verb),
// and in a phrase each word with its own entry as a tappable button.

const plain = segs => segs.map(s => s.reading ? <ruby>{s.text}<rt>{s.reading}</rt></ruby> : s.text);
const ruby = segs => segs.map(s => s.c ? <span className={s.c}>{merge(plain([s]))}</span> : plain([s]));

// A word whose segments share one colour gets one tint around the whole word (furigana included)
export const colourOf = segs => { const c = segs[0] && segs[0].c; return c && segs.every(s => s.c === c) ? c : ""; };

function group(g, id, onWord) {
  const c = colourOf(g.s), inner = merge(c ? plain(g.s) : ruby(g.s));
  if (g.i == null) return c ? <span className={c}>{inner}</span> : inner;
  return <button type="button" className={"w" + (c ? " " + c : "")} data-w={g.i} data-in={id} aria-haspopup="dialog" onClick={() => onWord(g.i, id)}>{inner}</button>;
}

// The big word (or phrase) in the word slide-up
export const SheetWord = ({ w, id, onWord }) => merge(w.g ? w.g.map(g => group(g, id, onWord)) : ruby(w.f));

// "In 日本に行きます": the phrase a word was opened from, with that word in bold
export const Context = ({ phrase, id }) => merge(["In ", phrase.g.map(g => {
  const t = g.s.map(s => s.text).join("");
  return g.i == id ? <b>{t}</b> : t;
})]);

// A phrase in a list: plain text with its grammar tints
export const PhraseJa = ({ p }) => merge(p.g.map(g => {
  const t = g.s.map(x => x.text).join(""), c = colourOf(g.s);
  return c ? <span className={c}>{t}</span> : t;
}));

// A word with furigana over its kanji, e.g. segs = [{ text: "来", reading: "らい" }, { text: "月", reading: "げつ" }]
export const Furigana = ({ segs }) => merge(plain(segs));

// A grammar tint around a word: "vb" verb (mint), "pt" particle (amber)
export const GrammarTint = ({ kind, children }) => <span className={kind}>{children}</span>;
