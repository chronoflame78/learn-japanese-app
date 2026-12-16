import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getState, updateState } from "../../lib/storage";
import { renderApp } from "../../test/renderApp";

describe("grammar levels", () => {
  it("lists the five levels; N5 is selected by default", async () => {
    renderApp("/grammar");
    expect(await screen.findByRole("link", { name: /N5/ })).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox", { name: /^Practise N\d$/ })).toHaveLength(5);
    expect(screen.getByLabelText("Practise N5")).toBeChecked();
    await userEvent.click(screen.getByLabelText("Practise N4"));
    expect(getState().grammar.selection.levels).toEqual(["n5", "n4"]);
  });

  it("groups N5 by Minna lesson", async () => {
    renderApp("/grammar/n5");
    expect(await screen.findByRole("heading", { level: 2, name: "Lesson 1" })).toBeInTheDocument();
  });

  it("shows not-found for an unknown level", () => {
    renderApp("/grammar/n6");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});

describe("grammar point", () => {
  it("switches between short and detailed explanations and remembers it", async () => {
    renderApp("/grammar/p/te-mo");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("〜ても、〜");
    expect(screen.getByText(/Says that the result does not change/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Detailed" }));
    expect(screen.getByRole("button", { name: "Detailed" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/^Form: いっても/)).toBeInTheDocument();
    expect(getState().grammar.explanation).toBe("long");
  });

  it("shows furigana on examples and hides it when switched off", async () => {
    const { container } = renderApp("/grammar/p/te-mo");
    await screen.findByRole("heading", { level: 1 });
    expect(container.querySelector("rt")).not.toBeNull();
    await userEvent.click(screen.getByRole("checkbox", { name: "Furigana" }));
    expect(container.querySelector("rt")).toBeNull();
    expect(getState().grammar.furigana).toBe(false);
  });

  it("shows not-found for an unknown point", async () => {
    renderApp("/grammar/p/no-such-point");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});

describe("grammar quiz", () => {
  it("runs a fill-in-the-blank quiz to the results and records progress", async () => {
    updateState((s) => ({ ...s, grammar: { ...s.grammar, selection: { levels: ["n5"], lessons: [1] } } }));
    renderApp("/grammar/quiz?mode=blank");
    const total = Number((await screen.findByText(/Question 1 of (\d+)/)).textContent?.match(/of (\d+)/)?.[1]);
    expect(total).toBe(5);
    for (let i = 0; i < total; i++) {
      await userEvent.keyboard("1");
      await userEvent.click(screen.getByRole("button", { name: /Next|See results/ }));
    }
    expect(screen.getByText(new RegExp(`You got \\d+ of ${total} right\\.`))).toBeInTheDocument();
    const recorded = Object.keys(getState().progress).filter((id) => id.startsWith("grammar-"));
    expect(recorded).toHaveLength(5);
  });

  it("runs a pattern → meaning quiz", async () => {
    updateState((s) => ({ ...s, grammar: { ...s.grammar, selection: { levels: ["n5"], lessons: [1] } } }));
    renderApp("/grammar/quiz?mode=meaning");
    expect(await screen.findByText("What does this pattern mean?")).toBeInTheDocument();
    expect(document.querySelectorAll(".choiceText")).toHaveLength(4);
  });
});
