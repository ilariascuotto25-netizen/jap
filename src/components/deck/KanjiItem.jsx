import { Link } from "react-router";
import { CheckIcon } from "../icons.jsx";

const state = (learned, read, current) => (learned ? " learned" : "") + (read ? " read" : "") + (current ? " current" : "");

// A kanji in the deck's List view: kanji, short meaning, a check when learned. Opened kanji are tinted, the current one outlined.
export const KanjiRow = ({ level, kanji, meaning, learned, read, current }) => (
  <Link className={"row" + state(learned, read, current)} to={`/${level}/${kanji}.html`} data-kanji={kanji} {...(current ? { "aria-current": "page" } : {})}>
    <span className="rk" lang="ja">{kanji}</span><span className="rmn">{meaning}</span>
    <span className="row-check" title="Learned"><CheckIcon size={24} /></span></Link>
);

// The same kanji as a square tile in the Grid view
export const KanjiTile = ({ level, kanji, meaning, learned, read, current }) => (
  <Link className={"tile" + state(learned, read, current)} to={`/${level}/${kanji}.html`} data-kanji={kanji} {...(current ? { "aria-current": "page" } : {})}>
    <span className="tk" lang="ja">{kanji}</span><span className="tm">{meaning}</span>
    <span className="tile-check" aria-label="learned"><CheckIcon size={16} /></span></Link>
);
