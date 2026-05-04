// @ts-check
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import solid from "eslint-plugin-solid/configs/typescript";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "node_modules/**",
      ".vinxi/**",
      ".output/**",
      "dist/**",
      "build/**",
      "data/**",
      "src/db/migrations/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    ...solid,
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { project: "tsconfig.json" },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ["scripts/**/*.{js,ts}", "src/db/**/*.ts", "drizzle.config.ts"],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  prettier,
);
