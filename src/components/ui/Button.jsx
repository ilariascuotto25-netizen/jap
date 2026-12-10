import { Link } from "react-router";

// The app's main button: plum gradient (primary) or white with a plum label (secondary). With `to` it's a link.
export function Button({ variant = "primary", to, className, children, ...rest }) {
  const cls = "q-btn" + (variant === "secondary" ? " secondary" : "") + (className ? " " + className : "");
  return to ? <Link className={cls} to={to} {...rest}>{children}</Link> : <button type="button" className={cls} {...rest}>{children}</button>;
}

// A row of dialog buttons, side by side
export const DialogButtons = ({ children }) => <div className="ad-btns">{children}</div>;
