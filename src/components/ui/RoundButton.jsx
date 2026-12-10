import { Link } from "react-router";
import { BackIcon, CloseIcon } from "../icons.jsx";

const ICON = { back: <BackIcon />, close: <CloseIcon /> };

// Round white Back (←) or Close (×) button, 44px. With `to` it's a link. className adds a placement class (sheet-back, sheet-close).
export function RoundButton({ kind = "back", to, className, children, ...rest }) {
  const cls = "nav-btn " + kind + "-btn" + (className ? " " + className : "");
  const inner = children || ICON[kind];
  return to ? <Link className={cls} to={to} {...rest}>{inner}</Link> : <button type="button" className={cls} {...rest}>{inner}</button>;
}
