import { useState } from "react";
import useModal from "../../hooks/useModal.js";
import { CloseIcon, AudioPlay } from "../icons.jsx";
import { SheetWord, Context } from "./furigana.jsx";
import { get, put } from "../../lib/storage.js";
import { play } from "../../lib/audio.js";
import { Button } from "../ui/Button.jsx";
import { RoundButton } from "../ui/RoundButton.jsx";
import { PhraseRow } from "./PhraseRow.jsx";
import { PhrasesEmpty } from "./CardParts.jsx";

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
          <RoundButton kind="back" className="sheet-back" id="sheet-back" aria-label={cur && cur.parent != null ? "Back to the phrase" : cur ? "Back to the phrases" : "Back to the phrase"} hidden={backHidden} onClick={back} />
          <RoundButton kind="close" className="sheet-close" id="sheet-close" aria-label="Close" onClick={() => setSheet(null)} />
          <p className="sheet-ctx" id="sheet-ctx" lang="ja" hidden={!cur || cur.parent == null}>{cur && cur.parent != null && <Context phrase={words[cur.parent]} id={cur.id} />}</p>
          <p className="sheet-word" id="sheet-word" lang="ja">{w && <SheetWord w={w} id={cur.id} onWord={showWord} />}</p><p className="sheet-meaning" id="sheet-meaning">{w ? w.m : ""}</p>
          <div className="sheet-acts">
            <Button variant="secondary" className="sheet-ph" id="sheet-phrases" aria-haspopup="dialog" hidden={!w || !w.ph} onClick={() => setListOpen(true)}>{PHRASES_ICON}Phrases</Button>
            <button type="button" className={"play" + (w && w.a ? " has-audio" : "")} id="sheet-play" data-say={w ? w.r : ""} aria-label={!w ? "Play pronunciation" : w.p ? "Play phrase" : "Play " + w.w}
                    onClick={() => play(w.a, w.r)}><AudioPlay /></button></div>
          <ColourKey id="ckey-sheet" hidden={!w || !w.p || keyClosed} onClose={closeKey} />
        </div>
      </dialog>
      <dialog className="sheet ph-sheet" id="phrases-sheet" aria-labelledby="ph-sheet-title" ref={listRef} onClick={onListBackdrop}>
        <div className="sheet-body" tabIndex="-1">
          <span className="sheet-handle" aria-hidden="true"></span>
          <RoundButton kind="back" className="sheet-back" id="ph-sheet-back" aria-label="Back to the word" onClick={() => setListOpen(false)} />
          <RoundButton kind="close" className="sheet-close" id="ph-sheet-close" aria-label="Close" onClick={() => { setListOpen(false); setSheet(null); }} />
          <p className="ph-sheet-title" id="ph-sheet-title"><b>Phrases</b><span lang="ja" id="ph-sheet-word">{lw && lw.ph ? lw.w : ""}</span></p>
          <div className="ph-sheet-list" id="ph-sheet-list">{lw && lw.ph && (lw.ph.length
            ? <ul className="phrases">{lw.ph.map(i => (
                <PhraseRow key={i} id={i} phrase={words[i]} onOpen={() => { setListOpen(false); setSheet({ id: i, parent: null, listWord: cur.id }); }} />))}</ul>
            : <PhrasesEmpty />)}</div>
        </div>
      </dialog>
    </>
  );
}
