import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", ".next-mobile/**", "node_modules/**", "next-env.d.ts", "out/**", "android/**", "ios/**", "lighthouse/**"] },
];

export default config;
