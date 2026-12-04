import { RouterProvider, createHashRouter } from "react-router";
import { I18nProvider } from "../i18n/I18nProvider";
import { routes } from "./routes";

const router = createHashRouter(routes);

export function App() {
  return (
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>
  );
}
