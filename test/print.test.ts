import { expect, test } from "bun:test";
import { parse, print } from "@markless/yuku";

const printed = (source: string) => print(parse(source, { path: "a.tsui" })).code;

const inElement = (block: string) => `export function A() @{
  <ul>
    ${block.replaceAll("\n", "\n    ")}
  </ul>
}`;

test.each([
  ["@for", "@for (const item of items; key item) {\n  <li>{item}</li>\n} @empty {\n  <li>none</li>\n}"],
  ["@if", "@if (a) {\n  <li>a</li>\n} @else if (b) {\n  <li>b</li>\n} @else {\n  <li>c</li>\n}"],
  ["@switch", "@switch (a) {\n  @case 1: {\n    <li>a</li>\n  }\n  @default: {\n    <li>b</li>\n  }\n}"],
  ["@try", "@try {\n  <li>a</li>\n} @pending {\n  <li>b</li>\n} @catch (e) {\n  <li>c</li>\n}"],
  ["a block in a block", "@if (a) {\n  @for (const b of a) {\n    <li>{b}</li>\n  }\n}"],
  ["statements", "@if (a) {\n  const b = a;\n  <li>{b}</li>\n}"],
])("%s inside an element is indented from its own line", (_, block) => {
  const source = inElement(block);
  expect(printed(source).trimEnd()).toBe(source);
});

test("a block written on one line inside an element is indented from that line", () => {
  expect(printed("export function A() @{\n  <ul>\n    @for (const i of l) {<li>{i}</li>}\n  </ul>\n}").trimEnd()).toBe(
    inElement("@for (const i of l) {\n  <li>{i}</li>\n}"),
  );
});
