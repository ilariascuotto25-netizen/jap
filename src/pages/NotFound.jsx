import Page from "../components/Page.jsx";
import { RoundButton } from "../components/ui/RoundButton.jsx";

export default function NotFound() {
  return (
    <Page sheet="level" title="Not found · Manabi 学び" bodyClass="deck-page main-page level-page">
      <main>
        <header className="deck-head"><div className="deck-title"><RoundButton kind="back" to="/index.html" aria-label="Back to all levels" /><h1>Page not found</h1></div></header>
        <p className="main-sub">This page doesn't exist. Go back to the levels to keep studying.</p>
      </main>
    </Page>
  );
}
