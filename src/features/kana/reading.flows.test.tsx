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

  it("shows a word's romaji when the word is tapped", async () => {
    renderApp(FIRST);
    const sentence = await screen.findByRole("listitem", { name: "Sentence 2" });
    const word = within(sentence).getByRole("button", { name: "わたし" });
    await userEvent.click(word);
    expect(word).toHaveAttribute("aria-pressed", "true");
    expect(within(word).getByText("watashi")).toBeInTheDocument();
  });

  it("reveals one sentence's romaji and meaning, or all of them", async () => {
    renderApp(FIRST);
    const second = await screen.findByRole("listitem", { name: "Sentence 2" });
    await userEvent.click(within(second).getByRole("button", { name: "Romaji" }));
    expect(screen.getByText("Watashi wa Nakamura desu.")).toBeInTheDocument();
    expect(screen.queryByText("Hajimemashite.")).not.toBeInTheDocument();

    await userEvent.click(within(second).getByRole("button", { name: "Meaning" }));
    expect(screen.getByText("I am Nakamura.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show all romaji" }));
    expect(screen.getByText("Hajimemashite.")).toBeInTheDocument();
  });

  it("toggles all romaji with the R key", async () => {
    renderApp(FIRST);
    await screen.findByRole("listitem", { name: "Sentence 1" });
    await userEvent.keyboard("r");
    expect(screen.getByText("Hajimemashite.")).toBeInTheDocument();
    await userEvent.keyboard("r");
    expect(screen.queryByText("Hajimemashite.")).not.toBeInTheDocument();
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
    expect(screen.getByText("Tôi là Nakamura.")).toBeInTheDocument();
  });

  it("shows not-found for an unknown passage", async () => {
    renderApp("/kana/reading/reading-mixed-nope");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});
