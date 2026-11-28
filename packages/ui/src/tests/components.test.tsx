import { BrandLogo } from "@katha/ui/components/brand-logo";
import { GenericAvatar } from "@katha/ui/components/generic-avatar";
import { PresenceDot } from "@katha/ui/components/presence-dot";
import { getInitials } from "@katha/ui/lib/utils";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

describe("BrandLogo", () => {
  it("renders the brand mark as a plain anchor by default", () => {
    const markup = renderToStaticMarkup(<BrandLogo />);

    expect(markup).toContain("<a");
    expect(markup).toContain('href="/"');
    expect(markup).toContain("Katha");
  });

  it("composes a custom element through the Base UI render prop", () => {
    const markup = renderToStaticMarkup(<BrandLogo render={<span data-testid="router-link" />} />);

    expect(markup).toContain('data-testid="router-link"');
    expect(markup).toContain("Katha");
  });
});

describe("GenericAvatar", () => {
  it("falls back to initials derived from the name", () => {
    const markup = renderToStaticMarkup(<GenericAvatar name="Maya Kapoor" />);

    expect(markup).toContain("MK");
  });
});

describe("PresenceDot", () => {
  it("uses the semantic presence token for the status", () => {
    const markup = renderToStaticMarkup(<PresenceDot presence="online" />);

    expect(markup).toContain("bg-presence-online");
  });

  it("treats an unknown presence as offline", () => {
    const markup = renderToStaticMarkup(<PresenceDot presence={undefined} />);

    expect(markup).toContain("bg-muted-foreground/40");
  });
});

describe("getInitials", () => {
  it("derives initials from a two-word name", () => {
    expect(getInitials("Maya Kapoor")).toBe("MK");
  });

  it("splits handles on separators", () => {
    expect(getInitials("maya.ui")).toBe("MU");
  });

  it("handles empty input gracefully", () => {
    expect(getInitials("  ")).toBe("?");
  });
});
