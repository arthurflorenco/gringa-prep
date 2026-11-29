import { describe, expect, it } from "vitest";
import { safeUrl } from "@/lib/safe-url";

describe("safeUrl", () => {
  it("keeps http(s) links", () => {
    expect(safeUrl("https://jobs.example.com/123")).toBe("https://jobs.example.com/123");
    expect(safeUrl(" http://example.com ")).toBe("http://example.com/");
  });
  it("drops scripts and junk", () => {
    expect(safeUrl("javascript:alert(1)")).toBe(undefined);
    expect(safeUrl("data:text/html,<script>alert(1)</script>")).toBe(undefined);
    expect(safeUrl("not a url")).toBe(undefined);
    expect(safeUrl(undefined)).toBe(undefined);
  });
});
