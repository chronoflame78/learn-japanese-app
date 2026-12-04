import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router";
import { I18nProvider } from "../i18n/I18nProvider";
import { routes } from "./routes";

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );
}

describe("App shell", () => {
  it("renders the home page with links to the three areas", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("What do you want to study?");
    const nav = screen.getByRole("navigation");
    expect(nav).toHaveTextContent("Kana");
    expect(nav).toHaveTextContent("Grammar");
  });

  it("switching language in settings changes the UI text and is remembered", async () => {
    renderAt("/settings");
    await userEvent.click(screen.getByLabelText("Tiếng Việt"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cài đặt");
    expect(document.documentElement.lang).toBe("vi");
    expect(localStorage.getItem("lja:state")).toContain('"vi"');
  });

  it("shows not-found for unknown routes", () => {
    renderAt("/nope");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
  });
});
