import type { RouteObject } from "react-router";
import { Layout } from "./Layout";
import { HomePage } from "./HomePage";
import { NotFoundPage } from "./NotFoundPage";
import { KanaHomePage } from "../features/kana/KanaHomePage";
import { KanaChartPage } from "../features/kana/KanaChartPage";
import { FlashcardsPage } from "../features/kana/FlashcardsPage";
import { QuizPage } from "../features/kana/QuizPage";
import { KanjiPage } from "../features/kanji/KanjiPage";
import { GrammarPage } from "../features/grammar/GrammarPage";
import { SettingsPage } from "../features/settings/SettingsPage";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "kana", element: <KanaHomePage /> },
      { path: "kana/:script", element: <KanaChartPage /> },
      { path: "kana/:script/flashcards", element: <FlashcardsPage /> },
      { path: "kana/:script/quiz", element: <QuizPage /> },
      { path: "kanji", element: <KanjiPage /> },
      { path: "grammar", element: <GrammarPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
