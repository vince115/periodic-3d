import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { SUPPORT_URL, SiteFooter } from "@/components/layout/SiteFooter";

describe("SiteFooter", () => {
  it("links to Ko-fi in a new tab, and says so to screen readers", () => {
    render(<SiteFooter />);
    const link = screen.getByRole("link", { name: /Buy me a coffee/ });
    expect(link).toBe(screen.getByTestId("site-support"));
    expect(SUPPORT_URL).toBe("https://ko-fi.com/vince115");
    expect(link).toHaveAttribute("href", SUPPORT_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("（Ko-fi，另開新分頁）");
  });

  it("appears at the bottom of every page built on the app shell", () => {
    render(
      <AppShell activeNavId="element-stories">
        <p>page content</p>
      </AppShell>,
    );
    const footer = screen.getByRole("contentinfo");
    expect(footer).toBe(screen.getByTestId("site-footer"));
    // After the page content, not before it.
    const content = screen.getByText("page content");
    expect(content.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
