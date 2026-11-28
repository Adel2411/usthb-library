import { afterEach, describe, expect, it } from "vitest";
import { forms } from "@/config/forms";
import { reportFormUrl, submitFormUrl } from "@/lib/forms";

const submit = { ...forms.submit };
afterEach(() => Object.assign(forms.submit, submit));

describe("prefilled form URLs", () => {
  it("returns null while the form is not configured", () => {
    expect(forms.submit.url === null ? submitFormUrl({ moduleId: "acad-thl" }) : null).toBeNull();
    expect(forms.report.url === null ? reportFormUrl("res_x", "https://drive.google.com/x") : null).toBeNull();
  });

  it("encodes prefilled values with the form's exact option labels", () => {
    Object.assign(forms.submit, {
      url: "https://docs.google.com/forms/d/e/FORM/viewform",
      fields: { moduleId: "entry.1", track: "entry.2", year: "entry.3", semester: "entry.4", moduleName: "entry.5", scope: "entry.6" },
    });
    const url = new URL(submitFormUrl({ moduleId: "acad-thl", track: "L2–L3 ACAD", year: "L2", semester: "S4", moduleName: "THL · Théorie des langages", scope: "module" }) ?? "");
    expect(url.searchParams.get("usp")).toBe("pp_url");
    expect(url.searchParams.get("entry.1")).toBe("acad-thl");
    expect(url.searchParams.get("entry.2")).toBe("L2–L3 ACAD");
    expect(url.searchParams.get("entry.6")).toBe("Un module / One module");
    expect(url.searchParams.has("entry.0")).toBe(false);
  });
});
