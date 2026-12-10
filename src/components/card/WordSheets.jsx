import { useState } from "react";
import useModal from "../../hooks/useModal.js";
import { BackIcon, CloseIcon, AudioPlay } from "../icons.jsx";
import { SheetWord, Context, PhraseJa } from "./furigana.jsx";
import { get, put } from "../../lib/storage.js";
import { play } from "../../lib/audio.js";

const KEY = "colourkey:closed";
const PHRASES_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-7.5L7 20.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" fill="var(--brand-soft)" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M8 10h8M8 13h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" /></svg>
);

// One-time key for the grammar tints (and, in the sheet, the underline); × closes it everywhere
export function ColourKey({ id, hidden, onClose }) {
  return (
    <div className="ckey" id={id} hidden={hidden}><span className="ck vb">Verb</span><span className="ck pt">Particle</span>
      <span className="ck-ul">Underlined = opens</span>
      <button type="button" className="ck-x" aria-label="Close the colour key" onClick={onClose}><CloseIcon /></button></div>
  );
}

// The word slide-up and, on top of it, the word's Phrases slide-up.
// state.id: the word or phrase shown; state.parent: the phrase it was opened from (← goes back to it);
// state.listWord: the phrase came from that word's Phrases list (← goes back to the list).
export function useWordSheets(words) {
  const [sheet, setSheet] = useState(null);          // {id, parent, listWord} or null
  const [listOpen, setListOpen] = useState(false);
  const [keyClosed, setKeyClosed] = useState(() => get(KEY) === "1");
  const closeKey = () => { put(KEY, "1"); setKeyClosed(true); };
  // from the card: a headword
  const openWord = id => setSheet({ id, parent: null, listWord: null });
  return { sheet, setSheet, listOpen, setListOpen, keyClosed, closeKey, openWord, words };
}

export function WordSheets({ s }) {
  const { sheet, setSheet, listOpen, setListOpen, keyClosed, closeKey, words } = s;
  const [ref, onBackdrop] = useModal(!!sheet, () => { setListOpen(false); setSheet(null); });
  const [listRef, onListBackdrop] = useModal(listOpen, () => setListOpen(false));
  // keep showing the last word while the sheet slides away
  const [last, setLast] = useState(null);
  if (sheet && sheet !== last) setLast(sheet);
  const cur = sheet || last;
  const w = cur ? words[cur.id] : null;

  const showWord = (id, parent) => setSheet({ id, parent, listWord: parent == null ? null : cur.listWord });
  const back = () => {
    if (cur.parent != null) setSheet({ id: cur.parent, parent: null, listWord: cur.listWord });
    else if (cur.listWord != null) { setSheet({ id: cur.listWord, parent: null, listWord: null }); setListOpen(true); }   // the word again, its list on top
  };
  const backHidden = !cur || (cur.parent == null && !(cur.listWord != null && w.p));
  const lw = cur && words[cur.id];
  return (
    <>
      <dialog className={"sheet" + (w && w.p ? " is-phrase" : "") + (w && w.g && w.g.some(g => g.i != null) ? " has-words" : "")} id="word-sheet" aria-labelledby="sheet-word" ref={ref} onClick={onBackdrop}>
        <div className="sheet-body" tabIndex="-1" data-autofocus>
          <span className="sheet-handle" aria-hidden="true"></span>
          <button type="button" className="nav-btn back-btn sheet-back" id="sheet-back" aria-label={cur && cur.parent != null ? "Back to the phrase" : cur ? "Back to the phrases" : "Back to the phrase"} hidden={backHidden} onClick={back}><BackIcon /></button>
          <button type="button" className="nav-btn close-btn sheet-close" id="sheet-close" aria-label="Close" onClick={() => setSheet(null)}><CloseIcon /></button>
          <p className="sheet-ctx" id="sheet-ctx" lang="ja" hidden={!cur || cur.parent == null}>{cur && cur.parent != null && <Context phrase={words[cur.parent]} id={cur.id} />}</p>
          <ColourKey id="ckey-sheet" hidden={!w || !w.p || keyClosed} onClose={closeKey} />
          <p className="sheet-word" id="sheet-word" lang="ja">{w && <SheetWord w={w} id={cur.id} onWord={showWord} />}</p><p className="sheet-meaning" id="sheet-meaning">{w ? w.m : ""}</p>
          <div className="sheet-acts">
            <button type="button" className="q-btn secondary sheet-ph" id="sheet-phrases" aria-haspopup="dialog" hidden={!w || !w.ph} onClick={() => setListOpen(true)}>{PHRASES_ICON}Phrases</button>
            <button type="button" className={"play" + (w && w.a ? " has-audio" : "")} id="sheet-play" data-say={w ? w.r : ""} aria-label={!w ? "Play pronunciation" : w.p ? "Play phrase" : "Play " + w.w}
                    onClick={() => play(w.a, w.r)}><AudioPlay /></button></div>
          <p className="sheet-hint">Tap an underlined word to see it on its own.</p>
        </div>
      </dialog>
      <dialog className="sheet ph-sheet" id="phrases-sheet" aria-labelledby="ph-sheet-title" ref={listRef} onClick={onListBackdrop}>
        <div className="sheet-body" tabIndex="-1">
          <span className="sheet-handle" aria-hidden="true"></span>
          <button type="button" className="nav-btn back-btn sheet-back" id="ph-sheet-back" aria-label="Back to the word" onClick={() => setListOpen(false)}><BackIcon /></button>
          <button type="button" className="nav-btn close-btn sheet-close" id="ph-sheet-close" aria-label="Close" onClick={() => { setListOpen(false); setSheet(null); }}><CloseIcon /></button>
          <p className="ph-sheet-title" id="ph-sheet-title"><b>Phrases</b><span lang="ja" id="ph-sheet-word">{lw && lw.ph ? lw.w : ""}</span></p>
          <div className="ph-sheet-list" id="ph-sheet-list">{lw && lw.ph && (lw.ph.length
            ? <ul className="phrases">{lw.ph.map(i => (
                <li key={i}><button type="button" className="phrase-btn ph-open" data-p={i} onClick={() => { setListOpen(false); setSheet({ id: i, parent: null, listWord: cur.id }); }}>
                  <span className="ph-ja" lang="ja"><PhraseJa p={words[i]} /></span><span className="ph-en">{words[i].m}</span></button></li>))}</ul>
            : <div className="ph-empty"><img src="/img/notebook.jpg" alt="" width="56" height="56" /><p>No example phrases for this word yet.</p></div>)}</div>
        </div>
      </dialog>
    </>
  );
}
