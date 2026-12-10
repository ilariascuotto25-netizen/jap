import { createBrowserRouter, RouterProvider, ScrollRestoration, Outlet, useParams } from "react-router";
import Home from "./pages/Home.jsx";
import Level from "./pages/Level.jsx";
import Deck from "./pages/Deck.jsx";
import Card from "./pages/Card.jsx";
import Quiz from "./pages/Quiz.jsx";
import NotFound from "./pages/NotFound.jsx";

// The same addresses as the static site (N5/index.html, N5/日.html, …), so saved links and
// home-screen shortcuts keep working.
function LevelFile() {
  const { level, file } = useParams();
  if (file === "index.html") return <Deck level={level} />;
  if (file === "level.html") return <Level level={level} />;
  if (file === "quiz.html") return <Quiz level={level} />;
  if (file.endsWith(".html")) return <Card level={level} kanji={file.slice(0, -5)} />;
  return <NotFound />;
}

function Root() {
  return <><ScrollRestoration /><Outlet /></>;
}

const router = createBrowserRouter([{
  element: <Root />,
  children: [
    { path: "/", element: <Home /> },
    { path: "/index.html", element: <Home /> },
    { path: "/:level", element: <DeckIndex /> },
    { path: "/:level/:file", element: <LevelFile /> },
    { path: "*", element: <NotFound /> },
  ],
}]);

function DeckIndex() {
  const { level } = useParams();
  return <Deck level={level} />;
}

export default function App() {
  return <RouterProvider router={router} />;
}
