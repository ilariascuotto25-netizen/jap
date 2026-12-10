import { Link } from "react-router";

// The deck page's two big buttons: Continue / Start (primary, plum) and Quiz
export const DeckAction = ({ primary, to, children, ...rest }) => <Link className={"act" + (primary ? " act-primary" : "")} to={to} {...rest}>{children}</Link>;
