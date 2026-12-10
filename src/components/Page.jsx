import { useLayoutEffect } from "react";
import home from "../styles/home.css?inline";
import level from "../styles/level.css?inline";
import deck from "../styles/deck.css?inline";
import card from "../styles/card.css?inline";
import quiz from "../styles/quiz.css?inline";

// Each page keeps the exact stylesheet it had as a static page. Only the current page's sheet is in the
// document, so rules with the same names on different pages (.view, .row, …) never meet.
const SHEETS = { home, level, deck, card, quiz };

export default function Page({ sheet, title, bodyClass, bodyData = {}, children }) {
  useLayoutEffect(() => {
    const style = document.createElement("style");
    style.dataset.page = sheet;
    style.textContent = SHEETS[sheet];
    document.head.appendChild(style);
    document.title = title;
    document.body.className = bodyClass;
    for (const [k, v] of Object.entries(bodyData)) document.body.dataset[k] = v;
    return () => {
      style.remove();
      document.body.className = "";
      for (const k of Object.keys(bodyData)) delete document.body.dataset[k];
    };
  }, [sheet, title, bodyClass, JSON.stringify(bodyData)]);
  return children;
}
