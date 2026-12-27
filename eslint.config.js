import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ["components/**/*.tsx", "pages/**/*.tsx"],
    rules: {
      "no-alert": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXOpeningElement[name.name='Button'] > JSXAttribute[name.name='color']:not([value.value=/^(light|red)$/])",
          message: "버튼 색은 기본, light, red만 씁니다. (CLAUDE.md 8. Color)",
        },
        {
          selector:
            ":matches(Literal[value=/(^|[ :])(bg|text|border|ring)-(blue|amber|orange|teal|sky|indigo|purple|pink)-/], TemplateElement[value.raw=/(^|[ :])(bg|text|border|ring)-(blue|amber|orange|teal|sky|indigo|purple|pink)-/])",
          message:
            "정해진 색만 씁니다. 파란색은 primary-*를 쓰세요. (CLAUDE.md 8. Color)",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          name: "flowbite-react",
          importNames: ["Modal"],
          message:
            "팝업은 components/common/AppModal.tsx로 만듭니다. (CLAUDE.md 8. Dialogs)",
        },
      ],
    },
  },
  {
    files: ["components/common/AppModal.tsx"],
    rules: { "no-restricted-imports": "off" },
  },
);
