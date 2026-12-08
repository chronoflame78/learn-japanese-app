import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { loadKanji, parseLesson } from "../../lib/kanji";
import { getState, updateState } from "../../lib/storage";
import { renderApp } from "../../test/renderApp";

const strokeFiles = import.meta.glob<unknown>("/public/strokes/*.json", { eager: true, import: "default" });

beforeEach(() => {
  // Serve public/strokes/*.json to the stroke loader, as the dev server would.
  vi.stubGlobal("fetch", async (url: string) => {
    const name = String(url).split("/").pop() ?? "";
    const data = strokeFiles[`/public/strokes/${name}`];
    return { ok: data !== undefined, json: async () => data } as Response;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function selectLessons(lessons: number[], source: "both" | "book" | "vocab" = "both") {
  updateState((s) => ({ ...s, kanji: { selection: { lessons, source } } }));
}

describe("kanji lesson list", () => {
  it("lists 50 lessons; lessons without data cannot be selected", async () => {
    renderApp("/kanji");
    expect(await screen.findByRole("link", { name: "Lesson 1" })).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(50);
    expect(screen.getByLabelText("Practise lesson 50")).toBeDisabled();
    expect(screen.getByLabelText("Practise lesson 1")).toBeChecked();
  });

  it("saves the lesson and source selection", async () => {
    renderApp("/kanji");
    await userEvent.click(await screen.findByLabelText("Practise lesson 2"));
    await userEvent.click(screen.getByLabelText("Kanji book"));
    expect(getState().kanji.selection).toEqual({ lessons: [1, 2], source: "book" });
  });
});

describe("kanji lesson page", () => {
  it("shows kanji from both sources with badges", async () => {
    renderApp("/kanji/lesson/2");
    const day = await screen.findByRole("link", { name: /^日/ });
    expect(within(day).getByText("Book")).toBeInTheDocument();
    const dict = screen.getByRole("link", { name: /^辞/ });
    expect(within(dict).getByText("Vocab")).toBeInTheDocument();
  });

  it("shows Hán Việt only in Vietnamese", async () => {
    renderApp("/kanji/lesson/2");
    await screen.findByRole("link", { name: /^日/ });
    expect(screen.queryByText("NHẬT")).not.toBeInTheDocument();
  });

  it("shows Hán Việt in Vietnamese", async () => {
    updateState((s) => ({ ...s, settings: { locale: "vi" } }));
    renderApp("/kanji/lesson/2");
    expect(await screen.findByText("NHẬT")).toBeInTheDocument();
    expect(screen.getByText("ngày; mặt trời")).toBeInTheDocument();
  });

  it("shows not-found for a lesson outside 1–50", () => {
    renderApp("/kanji/lesson/51");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});

describe("kanji detail", () => {
  it("shows readings, examples with furigana and stroke order", async () => {
    const { container } = renderApp(`/kanji/k/${encodeURIComponent("日")}`);
    expect(await screen.findByText("day; sun")).toBeInTheDocument();
    expect(screen.getByText("ニチ")).toBeInTheDocument();
    const ruby = container.querySelector("ruby");
    expect(ruby?.textContent).toContain("日本");
    expect(ruby?.querySelector("rt")?.textContent).toBe("にほん");
    expect(await screen.findByText(/Stroke 1 of 4/)).toBeInTheDocument();
  });

  it("toggles romaji for on'yomi and kun'yomi separately", async () => {
    renderApp(`/kanji/k/${encodeURIComponent("生")}`);
    await screen.findByText("ショウ");
    const [onToggle, kunToggle] = screen.getAllByRole("button", { name: "Romaji" });
    if (!onToggle || !kunToggle) throw new Error("expected two romaji toggles");
    expect(onToggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByText("shō")).not.toBeInTheDocument();

    await userEvent.click(onToggle);
    expect(onToggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("shō")).toBeInTheDocument();
    expect(screen.queryByText("nama")).not.toBeInTheDocument();

    await userEvent.click(kunToggle);
    expect(screen.getByText("nama")).toBeInTheDocument();
  });

  it("shows not-found for an unknown kanji", async () => {
    renderApp(`/kanji/k/${encodeURIComponent("鬱")}`);
    expect(await screen.findByText("Page not found")).toBeInTheDocument();
  });
});

describe("kanji quiz", () => {
  it("runs a meaning quiz to the results and records progress", async () => {
    selectLessons([3], "book");
    const index = await loadKanji();
    const meaningOf = (ch: string) => index.byChar.get(ch)?.meaning.en ?? "";
    renderApp("/kanji/quiz?mode=meaning");
    const total = (await screen.findByText(/Question 1 of (\d+)/)).textContent?.match(/of (\d+)/)?.[1];
    for (let i = 0; i < Number(total); i++) {
      const ch = document.querySelector(".bigKana")?.textContent ?? "";
      await userEvent.click(screen.getByRole("button", { name: meaningOf(ch) }));
      await userEvent.click(screen.getByRole("button", { name: /Next|See results/ }));
    }
    expect(screen.getByText(`You got ${total} of ${total} right.`)).toBeInTheDocument();
    expect(getState().progress["kanji-上"]).toMatchObject({ correct: 1, streak: 1 });
  });

  it("falls back from the Hán Việt mode in English", async () => {
    renderApp("/kanji/quiz?mode=hanviet");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Kanji → meaning");
  });
});

describe("parseLesson", () => {
  it("accepts 1–50 only", () => {
    expect(parseLesson("1")).toBe(1);
    expect(parseLesson("50")).toBe(50);
    expect(parseLesson("0")).toBeNull();
    expect(parseLesson("51")).toBeNull();
    expect(parseLesson("3a")).toBeNull();
    expect(parseLesson(undefined)).toBeNull();
  });
});
