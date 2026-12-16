import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import NotFound from "@/app/not-found";

it("the 404 page leads back to the home page and both tables", () => {
  render(<NotFound />);
  const main = within(screen.getByRole("main"));
  expect(main.getByRole("heading", { level: 1 })).toHaveTextContent("找不到這個頁面");
  expect(main.getByRole("link", { name: "回到首頁的元素週期表" })).toHaveAttribute("href", "/");
  expect(main.getByRole("link", { name: "3D 週期表" })).toHaveAttribute("href", "/3d");
  expect(screen.queryByRole("link", { current: "page" })).toBeNull();
});
