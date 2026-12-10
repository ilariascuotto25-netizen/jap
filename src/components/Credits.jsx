import { useState } from "react";
import useModal from "../hooks/useModal.js";
import { CloseIcon } from "./icons.jsx";
import { credits } from "../lib/data.js";

// "Show credits" at the bottom of the home page opens a slide-up with every data source and its licence
export default function Credits() {
  const [open, setOpen] = useState(false);
  const [ref, onBackdrop] = useModal(open, () => setOpen(false));
  return (
    <>
      <button type="button" className="credits-link" id="credits-link" aria-haspopup="dialog" onClick={() => setOpen(true)}>Show credits</button>
      <dialog className="sheet credits" id="credits-sheet" aria-labelledby="credits-title" ref={ref} onClick={onBackdrop}>
        <div className="sheet-body">
          <span className="sheet-handle" aria-hidden="true"></span>
          <button type="button" className="nav-btn close-btn sheet-close" id="credits-close" aria-label="Close" onClick={() => setOpen(false)}><CloseIcon /></button>
          <h2 className="cr-title" id="credits-title">Credits</h2>
          <div className="cr-list">
            {credits.groups.map(g => (
              <section className="cr-group" key={g.title}><h3>{g.title}</h3><ul>
                {g.items.map(it => (
                  <li key={it.name}><a href={it.url} target="_blank" rel="noopener">{it.name}</a>
                    <span className="cr-use">{it.use}</span><span className="cr-by">{it.by}</span></li>
                ))}
              </ul></section>
            ))}
            <p className="cr-note">{credits.note}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
