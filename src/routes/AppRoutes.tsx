import { createBrowserRouter } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import HomePage from "../pages/HomePage";
import DecksPage from "../pages/DecksPage";
import StudyPage from "../pages/StudyPage";
import StatsPage from "../pages/StatsPage";
import NotFoundPage from "../pages/NotFoundPage";
import DeckDetailsPage from "../pages/DeckDetailsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "decks",
        element: <DecksPage />,
      },
      {
        path: "study",
        element: <StudyPage />,
      },
      {
        path: "stats",
        element: <StatsPage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
      {
        path: "decks/:deckId",
        element: <DeckDetailsPage />,
      },
    ],
  },
]);
