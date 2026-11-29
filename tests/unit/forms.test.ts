import { describe, expect, it } from "vitest";
import { forms } from "@/config/forms";
import { formBody } from "@/lib/forms";

describe("formBody", () => {
  it("maps keys to entry IDs and skips empty answers", () => {
    const body = formBody("submit", { url: " https://drive.google.com/x ", types: "td,examens", notes: "  " });
    expect(body.get(forms.submit.fields.url)).toBe("https://drive.google.com/x");
    expect(body.get(forms.submit.fields.types)).toBe("td,examens");
    expect(body.has(forms.submit.fields.notes)).toBe(false);
  });

  it("posts to formResponse endpoints with unique entry IDs", () => {
    for (const form of Object.values(forms)) {
      expect(form.action).toMatch(/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/);
      const ids = Object.values(form.fields);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
