import type { RouteObject } from "react-router";
import { Layout } from "./Layout";
import { HomePage } from "./HomePage";
import { NotFoundPage } from "./NotFoundPage";
import { KanaHomePage } from "../features/kana/KanaHomePage";
import { KanaChartPage } from "../features/kana/KanaChartPage";
import { FlashcardsPage } from "../features/kana/FlashcardsPage";
import { QuizPage } from "../features/kana/QuizPage";
import { ReadingListPage } from "../features/kana/ReadingListPage";
import { ReadingPage } from "../features/kana/ReadingPage";
import { KanjiHomePage } from "../features/kanji/KanjiHomePage";
import { KanjiLessonPage } from "../features/kanji/KanjiLessonPage";
import { KanjiDetailPage } from "../features/kanji/KanjiDetailPage";
import { KanjiFlashcardsPage } from "../features/kanji/KanjiFlashcardsPage";
import { KanjiQuizPage } from "../features/kanji/KanjiQuizPage";
import { GrammarHomePage } from "../features/grammar/GrammarHomePage";
import { GrammarLevelPage } from "../features/grammar/GrammarLevelPage";
import { GrammarPointPage } from "../features/grammar/GrammarPointPage";
import { GrammarQuizPage } from "../features/grammar/GrammarQuizPage";
import { SettingsPage } from "../features/settings/SettingsPage";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "kana", element: <KanaHomePage /> },
      { path: "kana/reading", element: <ReadingListPage /> },
      { path: "kana/reading/:id", element: <ReadingPage /> },
      { path: "kana/:script", element: <KanaChartPage /> },
      { path: "kana/:script/flashcards", element: <FlashcardsPage /> },
      { path: "kana/:script/quiz", element: <QuizPage /> },
      { path: "kanji", element: <KanjiHomePage /> },
      { path: "kanji/lesson/:n", element: <KanjiLessonPage /> },
      { path: "kanji/k/:kanji", element: <KanjiDetailPage /> },
      { path: "kanji/flashcards", element: <KanjiFlashcardsPage /> },
      { path: "kanji/quiz", element: <KanjiQuizPage /> },
      { path: "grammar", element: <GrammarHomePage /> },
      { path: "grammar/quiz", element: <GrammarQuizPage /> },
      { path: "grammar/p/:id", element: <GrammarPointPage /> },
      { path: "grammar/:level", element: <GrammarLevelPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
