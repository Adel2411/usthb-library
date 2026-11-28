import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Physical-direction Tailwind utilities break the future Arabic (RTL) locale.
// Use logical ones instead: ms-/me-, ps-/pe-, start-/end-, text-start/text-end, border-s/e, rounded-s/e.
const physicalClass =
  "/(^|\\s|:)-?(ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|scroll-ml|scroll-mr)-|(^|\\s|:)text-(left|right)(\\s|$)/";
const rtlMessage = "Use logical Tailwind utilities (ms-/me-, ps-/pe-, start-/end-, text-start) for RTL support.";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `JSXAttribute[name.name='className'] Literal[value=${physicalClass}]`, message: rtlMessage },
        { selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=${physicalClass}]`, message: rtlMessage },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "coverage/**", ".claude/**", "playwright-report/**", "test-results/**"]),
]);
