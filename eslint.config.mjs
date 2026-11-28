import next from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...next,
  ...nextTs,
  { ignores: [".next/**", "node_modules/**", "playwright-report/**", "test-results/**", "next-env.d.ts"] },
  {
    files: ["src/engine/**"],
    ignores: ["src/engine/__tests__/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["@/*", "react", "react-dom", "next/*"] }],
      "no-restricted-syntax": [
        "error",
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: "Engine time must be injected." },
        { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: "Engine time must be injected." },
        { selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']", message: "Engine must be deterministic." },
      ],
    },
  },
];
export default config;
