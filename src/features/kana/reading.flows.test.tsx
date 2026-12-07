import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getState, updateState } from "../../lib/storage";
import { renderApp } from "../../test/renderApp";

const FIRST = "/kana/reading/reading-hiragana-1-jikoshokai";

describe("reading practice", () => {
  it("lists passages by level at /kana/reading (not the chart's not-found)", async () => {
    renderApp("/kana/reading");
    expect(await screen.findByRole("region", { name: "Hiragana 1" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Katakana" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Introducing myself/ })).toBeInTheDocument();
  });

  it("renders the passage as one paragraph", async () => {
    renderApp(FIRST);
    const word = await screen.findByRole("button", { name: "はじめまして" });
    const paragraph = word.closest("p");
    expect(paragraph).toHaveAttribute("lang", "ja");
    expect(paragraph).toHaveTextContent(/はじめまして。.*わたし.*どうぞ/);
  });

  it("shows a word's romaji and selects its sentence when the word is tapped", async () => {
    renderApp(FIRST);
    const word = (await screen.findAllByRole("button", { name: "わたし" }))[0] as HTMLElement;
    await userEvent.click(word);
    expect(word).toHaveAttribute("aria-pressed", "true");
    expect(within(word).getByText("watashi")).toBeInTheDocument();

    const panel = screen.getByRole("region", { name: "Selected sentence" });
    expect(within(panel).getByText("Sentence 2 of 5")).toBeInTheDocument();
    // The answer stays hidden until asked for.
    expect(screen.queryByText("Watashi wa Nakamura desu.")).not.toBeInTheDocument();
  });

  it("reveals the selected sentence's romaji and meaning in the panel", async () => {
    renderApp(FIRST);
    const panel = await screen.findByRole("region", { name: "Selected sentence" });
    expect(within(panel).getByText(/Tap a word or a sentence/)).toBeInTheDocument();

    await userEvent.click(screen.getAllByRole("button", { name: "わたし" })[0] as HTMLElement);
    await userEvent.click(within(panel).getByRole("button", { name: "Romaji" }));
    expect(within(panel).getByText("Watashi wa Nakamura desu.")).toBeInTheDocument();
    await userEvent.click(within(panel).getByRole("button", { name: "Meaning" }));
    expect(within(panel).getByText("I am Nakamura.")).toBeInTheDocument();

    await userEvent.click(within(panel).getByRole("button", { name: "Next sentence" }));
    expect(within(panel).getByText("Sentence 3 of 5")).toBeInTheDocument();
    expect(within(panel).queryByText("I am Nakamura.")).not.toBeInTheDocument();
  });

  it("shows romaji over every word and all meanings with the show-all buttons", async () => {
    renderApp(FIRST);
    await userEvent.click(await screen.findByRole("button", { name: "Show all romaji" }));
    expect(screen.getByText("hajimemashite")).toBeInTheDocument();
    expect(screen.getAllByText("watashi")).toHaveLength(2);

    await userEvent.click(screen.getByRole("button", { name: "Show all meanings" }));
    expect(screen.getByText(/^Nice to meet you\. I am Nakamura\./)).toBeInTheDocument();
  });

  it("supports keys: R for all romaji, arrows to move between sentences", async () => {
    renderApp(FIRST);
    const panel = await screen.findByRole("region", { name: "Selected sentence" });
    await userEvent.keyboard("r");
    expect(screen.getByText("hajimemashite")).toBeInTheDocument();
    await userEvent.keyboard("r");
    expect(screen.queryByText("hajimemashite")).not.toBeInTheDocument();

    await userEvent.keyboard("{ArrowRight}");
    expect(within(panel).getByText("Sentence 1 of 5")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowLeft}");
    expect(within(panel).getByText("Sentence 2 of 5")).toBeInTheDocument();
  });

  it("remembers the spacing choice", async () => {
    const { unmount } = renderApp(FIRST);
    await userEvent.click(await screen.findByLabelText("Spaces between words"));
    expect(getState().reading.spacing).toBe(false);
    unmount();
    renderApp(FIRST);
    expect(await screen.findByLabelText("Spaces between words")).not.toBeChecked();
  });

  it("marks a passage as read and shows it on the list", async () => {
    renderApp(FIRST);
    await userEvent.click(await screen.findByRole("button", { name: "Mark as read" }));
    expect(getState().reading.read["reading-hiragana-1-jikoshokai"]).toEqual(expect.any(Number));
    expect(screen.getByRole("button", { name: "Read ✓ — undo" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("link", { name: /Back to reading list/ }));
    const link = await screen.findByRole("link", { name: /Introducing myself/ });
    expect(within(link).getByText("Read")).toBeInTheDocument();
    expect(screen.getByText(/^· 1 of \d+ read$/)).toBeInTheDocument();
  });

  it("shows the read count on the kana home card", async () => {
    updateState((s) => ({ ...s, reading: { ...s.reading, read: { "reading-mixed-kafe": 1 } } }));
    renderApp("/kana");
    expect(await screen.findByText(/^1 of \d+ read$/)).toBeInTheDocument();
  });

  it("shows Vietnamese titles and meanings in the Vietnamese interface", async () => {
    updateState((s) => ({ ...s, settings: { locale: "vi" } }));
    renderApp(FIRST);
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Giới thiệu bản thân");
    await userEvent.click(screen.getByRole("button", { name: "Hiện toàn bộ nghĩa" }));
    expect(screen.getByText(/Tôi là Nakamura\./)).toBeInTheDocument();
  });

  it("switches to the kanji version and back", async () => {
    renderApp(FIRST);
    const toggle = await screen.findByRole("button", { name: "Show kanji" });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("button", { name: "私" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "学生" })).toBeInTheDocument();
    // Particles and kana-only words stay in kana.
    expect(screen.getAllByRole("button", { name: "は" }).length).toBeGreaterThan(0);

    await userEvent.keyboard("k");
    expect(screen.queryByRole("button", { name: "私" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "わたし" })).toHaveLength(2);
  });

  it("shows furigana, not romaji, above a tapped word in the kanji view", async () => {
    renderApp(FIRST);
    await userEvent.click(await screen.findByRole("button", { name: "Show kanji" }));
    const word = screen.getByRole("button", { name: "学生" });
    await userEvent.click(word);
    expect(within(word).getByText("がくせい")).toBeInTheDocument();
    expect(screen.queryByText("gakusei")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show all furigana" }));
    expect(screen.getByText("にほんご")).toBeInTheDocument();
    // The selected sentence survives switching views.
    const panel = screen.getByRole("region", { name: "Selected sentence" });
    expect(within(panel).getByText("Sentence 3 of 5")).toBeInTheDocument();
  });

  it("has no kanji toggle on a katakana-only passage", async () => {
    renderApp("/kana/reading/reading-katakana-menyu");
    await screen.findByRole("button", { name: "Show all romaji" });
    expect(screen.queryByRole("button", { name: "Show kanji" })).not.toBeInTheDocument();
  });

  it("shows not-found for an unknown passage", async () => {
    renderApp("/kana/reading/reading-mixed-nope");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});
