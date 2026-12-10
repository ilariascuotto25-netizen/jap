import { Link } from "react-router";
import { ArrowRight } from "./icons.jsx";

// White hero card (Figma "Hero card"): illustration, title, one line, a full-width plum button
export default function HeroCard({ title, text, img, alt, cta, to, artCls }) {
  return (
    <article className="home-hero">
      <div className={"home-hero-art" + (artCls ? " " + artCls : "")}><img src={img} alt={alt} width="1000" height="558" /></div>
      <div><h2 className="home-hero-title">{title}</h2><p className="home-hero-text">{text}</p></div>
      <Link className="home-cta" to={to}>{cta}<ArrowRight /></Link>
    </article>
  );
}
