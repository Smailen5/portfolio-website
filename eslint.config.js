import js from "@eslint/js";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsparser from "@typescript-eslint/parser";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettier from "eslint-plugin-prettier";
import eslintPluginTailwindcss from 'eslint-plugin-tailwindcss'

export default [
  js.configs.recommended,
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        // Browser globals
        window: "readonly",
        document: "readonly",
        console: "readonly",
        localStorage: "readonly",
        sessionStorage: "readonly",
        fetch: "readonly",

        // Node.js globals
        process: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        global: "readonly",
        Buffer: "readonly",

        // Timer globals
        setTimeout: "readonly",
        setInterval: "readonly",
        clearTimeout: "readonly",
        clearInterval: "readonly",

        // React globals (con JSX Transform)
        React: "readonly",

        // DOM types
        AbortController: "readonly",
        AbortSignal: "readonly",
        HTMLDivElement: "readonly",
        HTMLButtonElement: "readonly",
        HTMLElement: "readonly",
        MouseEvent: "readonly",
        MediaQueryListEvent: "readonly",
        Node: "readonly",
        Response: "readonly",
      },
    },
    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh, prettier,
      "@typescript-eslint": tseslint,
      tailwindcss: eslintPluginTailwindcss,
    },
    rules: {
      // Recommended rules
      ...js.configs.recommended.rules,
      ...tseslint.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "no-restricted-syntax": [
        "warn",
        "ExportDefaultDeclaration",
        "ExportSpecifier[exported.name='default']",
      ],

      // Prettier
      "prettier/prettier": "warn",

      // Tailwindcss
      ...eslintPluginTailwindcss.configs.recommended.rules,
      "tailwindcss/classnames-order": "off",
      "tailwindcss/no-custom-classname": [
        "warn",
        {
          whitelist: [
            'swap(?:-.*)?',
            'btn(?:-.*)?',
            'dropdown(?:-content)?',
            'menu',
            'rounded-box',
            'tooltip(?:-.*)?',
            'card(?:-.*)?',
            'badge(?:-outline)?',
            'link(?:-(primary|accent))?'
        ],
      },
    ],

      // TypeScript
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/no-explicit-any": "warn",

      // React
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react/jsx-no-target-blank": "off",
      "react/no-unescaped-entities": "warn",
      "react-refresh/only-export-components": [ "warn", { allowConstantExport: true }, ],

      // JS base
      "no-unused-vars": "off",
      "no-redeclare": "off",
    },
    settings: {
      react: {
        version: "detect",
      },
      tailwindcss: {
        cssConfigPath: './src/styles/app.css',
      }
    },
  },
  {
    ignores: ["dist", "test-db.js", ".netlify/**/*"],
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        process: "readonly",
        fetch: "readonly",
        console: "readonly",
        Buffer: "readonly",
      },
    },
  },
];
