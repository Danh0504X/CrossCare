import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "backend/generated/**",
      ".playwright/**",
      ".npm-cache/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        fetch: "readonly",
        URL: "readonly",
        setTimeout: "readonly",
        AbortSignal: "readonly",
      },
    },
  },
  {
    files: ["backend/scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly" } },
  },
  { files: ["**/*.ts", "**/*.tsx"], extends: tseslint.configs.recommended },
  {
    files: ["backend/**/*.cjs"],
    languageOptions: {
      globals: {
        module: "readonly",
        require: "readonly",
        test: "readonly",
        expect: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
        jest: "readonly",
        process: "readonly",
        fetch: "readonly",
        FormData: "readonly",
      },
    },
  },
);
