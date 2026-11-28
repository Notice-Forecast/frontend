import { readFile, writeFile } from "node:fs/promises";

const src = new URL("../src/styles/tokens.json", import.meta.url);
const out = new URL("../src/app/tokens.css", import.meta.url);
const { color, type, spacing, radius, shadow, size } = JSON.parse(await readFile(src, "utf8"));

const BASE = "paper";
const themes = color.themes.map((t) => t.id);
const pick = (value, theme) =>
  value[theme] ?? (theme === BASE ? undefined : value.clear) ?? value[BASE];

const themed = [
  ...color.tokens.map((t) => [`color-${t.name.replace(/^bg-/, "surface-")}`, t.value]),
  ...shadow.tokens.map((t) => [t.name, t.value]),
];

const TEXT_PROPS = {
  lineHeight: "line-height",
  fontWeight: "font-weight",
  letterSpacing: "letter-spacing",
};
const textVars = type.groups.flatMap((g) =>
  g.styles.flatMap((s) => [
    `--text-${s.name}: ${s.fontSize};`,
    ...Object.entries(TEXT_PROPS)
      .filter(([key]) => key in s)
      .map(([key, prop]) => `--text-${s.name}--${prop}: ${s[key]};`),
  ])
);

const sizeVar = {
  "tap-min": "spacing-tap",
  "content-max": "container-content",
  "glass-blur": "blur-glass",
};

const theme = [
  `--font-sans: ${type.families.sans};`,
  `--spacing: ${spacing.tokens.find((t) => t.name === "space-1").value};`,
  ...themed.map(([name, value]) => `--${name}: ${pick(value, BASE)};`),
  ...textVars,
  ...radius.tokens.map((t) => `--${t.name}: ${t.value};`),
  ...size.tokens.map((t) => `--${sizeVar[t.name]}: ${t.value};`),
];

const block = (selector, lines) => `${selector} {\n${lines.map((l) => `  ${l}`).join("\n")}\n}`;
const themeBlock = (id) =>
  block(
    `[data-theme="${id}"]`,
    themed.map(([name, value]) => `--${name}: ${pick(value, id)};`)
  );

const css = [
  "/* scripts/build-tokens.mjs 로 생성됨. tokens.json 을 고친 뒤 npm run tokens */",
  block("@theme", theme),
  ...[BASE, ...themes.filter((t) => t !== BASE)].map(themeBlock),
].join("\n\n");

await writeFile(out, `${css}\n`);
console.log(`tokens.css: ${themes.length} themes, ${themed.length} themed vars`);
