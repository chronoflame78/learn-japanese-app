import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { resetStateCache } from "../lib/storage";

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetStateCache();
});
