import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KANA } from "../../lib/kana";
import { getState, updateState } from "../../lib/storage";
import { renderApp } from "../../test/renderApp";
import type { KanaRowKey } from "../../types/kana";

function selectRows(rows: KanaRowKey[]) {
  updateState((s) => ({ ...s, kana: { selection: { ...s.kana.selection, hiragana: rows } } }));
}

const romajiOf = (kana: string) => KANA.hiragana.find((k) => k.kana === kana)?.romaji;

describe("kana chart", () => {
  it("renders 46 basic hiragana cells", () => {
    renderApp("/kana/hiragana");
    const basic = screen.getByRole("region", { name: "Basic" });
    expect(within(basic).getAllByRole("button")).toHaveLength(46);
  });

  it("disables the start buttons when no row is selected", async () => {
    renderApp("/kana/hiragana");
    for (const name of ["Basic"]) {
      const section = screen.getByRole("region", { name });
      await userEvent.click(within(section).getByLabelText("Select all"));
    }
    expect(screen.getByText("Select at least one row to practise.")).toBeInTheDocument();
    expect(screen.getByText("Start quiz")).toHaveAttribute("aria-disabled", "true");
    expect(getState().kana.selection.hiragana).toEqual([]);
  });

  it("opens the detail panel with stroke order", async () => {
    renderApp("/kana/hiragana");
    const basic = screen.getByRole("region", { name: "Basic" });
    await userEvent.click(within(basic).getAllByRole("button")[0] as HTMLElement);
    expect(await screen.findByText(/Stroke 1 of 3/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next stroke" }));
    expect(screen.getByText(/Stroke 1 of 3/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next stroke" }));
    expect(screen.getByText(/Stroke 2 of 3/)).toBeInTheDocument();
  });

  it("shows not-found for an unknown script", () => {
    renderApp("/kana/klingon");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});

describe("kana quiz", () => {
  it("runs a choice quiz to the result screen and records progress", async () => {
    selectRows(["basic:k"]);
    renderApp("/kana/hiragana/quiz?mode=choice-romaji");
    for (let i = 0; i < 5; i++) {
      const kana = document.querySelector(".bigKana")?.textContent ?? "";
      await userEvent.click(screen.getByRole("button", { name: romajiOf(kana) }));
      expect(screen.getByText(/Correct!/)).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: i === 4 ? "See results" : "Next" }));
    }
    expect(screen.getByText("You got 5 of 5 right.")).toBeInTheDocument();
    expect(getState().progress["hira-ka"]).toMatchObject({ correct: 1, streak: 1 });
  });

  it("accepts alternative romaji when typing, and lists misses", async () => {
    selectRows(["basic:s"]);
    renderApp("/kana/hiragana/quiz?mode=typing");
    const input = screen.getByLabelText("Your answer");
    for (let i = 0; i < 5; i++) {
      const kana = document.querySelector(".bigKana")?.textContent ?? "";
      const answer = kana === "し" ? "si" : kana === "そ" ? "xx" : (romajiOf(kana) ?? "");
      await userEvent.type(input, `${answer}{Enter}`);
      if (kana === "し") expect(screen.getByText(/Correct!/)).toBeInTheDocument();
      await userEvent.keyboard("{Enter}");
    }
    expect(screen.getByText("You got 4 of 5 right.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry missed" })).toBeInTheDocument();
    expect(getState().progress["hira-so"]).toMatchObject({ wrong: 1, streak: 0 });
  });
});

describe("kana flashcards", () => {
  it("re-queues a card marked Again and removes one marked Got it", async () => {
    selectRows(["basic:a"]);
    renderApp("/kana/hiragana/flashcards");
    expect(screen.getByText("5 cards left")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    await userEvent.click(screen.getByRole("button", { name: /Again/ }));
    expect(screen.getByText("5 cards left")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    await userEvent.click(screen.getByRole("button", { name: /Got it/ }));
    expect(screen.getByText("4 cards left")).toBeInTheDocument();
  });
});

describe("kana in Vietnamese", () => {
  it("shows Vietnamese labels", () => {
    updateState((s) => ({ ...s, settings: { locale: "vi" } }));
    renderApp("/kana");
    expect(screen.getAllByText(/Đã thuộc 0\//)).toHaveLength(2);
  });
});
