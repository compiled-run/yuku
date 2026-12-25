import { expect, test } from "bun:test";
import type { Node } from "yuku";
import { parse } from "@markless/yuku";

const parseTsui = (source: string) => parse(source, { path: "App.tsui", semanticErrors: true });

const firstError = (source: string) => {
  const error = parseTsui(source).diagnostics.find((d) => d.severity === "error");
  return error === undefined ? null : (/^TSUI\d{4}/.exec(error.message)?.[0] ?? error.message);
};

const render = (source: string) => {
  const statement = parseTsui(source).program.body[0] as Node & { body: { render: Node } };
  return statement.body.render;
};

const semicolonBefore = (token: string) => `Expected ';' after the statement, but found '${token}'`;

test.each([
  ["<a /> foo;", null],
  ["<a />(1);", null],
  ["(<a />).x;", null],
  ["const v = <a />.x;", semicolonBefore(".")],
  ["function f() { @{ <a /> } <b /> }", semicolonBefore("<")],
  ["function A() @{ @switch (x) { @case 1: { const z = 1; <a /> } } }", null],
  ["function A() @{ @switch (x) { @case 1: { <a /> <b /> } } }", "TSUI2011"],
  ["function A() @{ @switch (x) { @case 1: { if (y) break; <a /> } } }", null],
  ["function A() @{ @switch (x) { @case 1: { break; } } }", "TSUI2008"],
  [
    "function A() @{ @switch (x) { @case 1: { continue; } } }",
    "A 'continue' statement can only be used within an enclosing iteration statement",
  ],
  [
    "function A() @{ @switch (x) { @default: { <a /> } @default: { <b /> } } }",
    "A switch statement can only have one default clause",
  ],
  ["function A() @{ @for (const a of b; index i key k) { <a /> } }", null],
  ["function A() @{ @for (const a of b; index i;) { <a /> } }", null],
  ["function A() @{ @for (const a of b; key a, b) { <a /> } }", null],
  ["function A() @{ @for ({ a = 1 } of b) { <a /> } }", null],
  ["function A() @{ @for (const a of b; index [i]) { <a /> } }", "TSUI1011"],
  ["function A() @{ @for (const a of b; key k index i) { <a /> } }", "TSUI1011"],
  [
    "function A() @{ @for await (const a of b) { <a /> } }",
    "'for await' is only valid in async functions or modules",
  ],
  ["async function A() @{ @for await (const a of b) { <a /> } }", null],
  ["function A() @{ ; const a = 1;; <a />;; }", null],
  ["function A() @{ <div>@if (x) { <b /> } else (y)</div> }", null],
  ["function A() { @{ const v = @if (x) { return 1; <a /> }; <b /> } }", "TSUI2001"],
  ["function A() @{ @try { <div>@if (x) { return; }</div> } @catch { <b /> } }", "TSUI2001"],
  [
    "function A() @{ @try { <a /> } @catch (e, { r }) { <b /> } }",
    "The reset parameter of `@catch` names one identifier",
  ],
  ["function A() @{ @try { <a /> } }", "TSUI1010"],
  ["const a = <div><b>text</b>;", "TSUI1001"],
  ["function A() @{ <div> }", "TSUI1001"],
  ["function A() @{ <div><style>.a {}", "TSUI1001"],
  ["const a = <div><span>x</div>;", "TSUI1002"],
  ["const a = <div></span>;", "TSUI1002"],
  ["function A() @{ <div>a /* b</div> }", "TSUI1001"],
  ["function A() @{ <script>a</SCRIPT></script> }", "TSUI1004"],
  ["const a = <svg:rect />;", "TSUI1005"],
  ["const a = <a b={...c} />;", "TSUI1006"],
  ["function A() @{ <div>{a;}</div> }", "TSUI1007"],
  ["const a = <{undefined} />;", "TSUI2014"],
  ["const a = <{...a} />;", "TSUI2014"],
  ["function A() @{ <style>.a { b: }</style> }", "TSUI3013"],
  ["function A() @{ <style>.a > { b: c }</style> }", "TSUI3013"],
  ["function A() @{ <style>.a { b: c</style> }", "TSUI3013"],
  ["const a = <div>a <é /></div>;", null],
  ["import { x } from type;", null],
])("%s", (source, error) => {
  expect(firstError(source)).toBe(error);
});

const NO_COMPONENT =
  "TSUI has no `component` declarations. Write a function: `function Name(props) @{ ... }`.";
const NO_RENDERS =
  "TSUI has no `renders`. Write a function with a return type: `function Name(props): Type @{ ... }`.";

test.each([
  ["component App() { <a /> }", NO_COMPONENT],
  ["component App({ a }: Props) renders Row { <a /> }", NO_COMPONENT],
  ["component App<T>(props: T) @{ <a /> }", NO_COMPONENT],
  ["export component App() { <a /> }", NO_COMPONENT],
  ["export default component App() { <a /> }", NO_COMPONENT],
  ["function f() { component Inner() { <a /> } }", NO_COMPONENT],
  ["function A() renders Row @{ <a /> }", NO_RENDERS],
  ["const component = 1; component;", null],
  ["component(1);", null],
  ["component as Type;", null],
  ["component satisfies Type;", null],
  ["component in registry;", null],
  ["component instanceof Type;", null],
  ["component\nName(1);", null],
  ["component: for (;;) break component;", null],
  ["export default component;", null],
  ["const component = (component: string) => component;", null],
  ["function component() @{ <a /> }", null],
  ["function renders() @{ <a /> }", null],
  ["const renders = 1; renders;", null],
])("a function is the only component: %s", (source, error) => {
  expect(firstError(source)).toBe(error);
});

test("only `.tsui` is TSUI", () => {
  const source = "export function A() @{ <a /> }";
  const errors = (path: string) =>
    parse(source, { path }).diagnostics.filter((d) => d.severity === "error").length;
  expect(errors("App.tsui")).toBe(0);
  expect(errors("App.tsrx")).toBeGreaterThan(0);
  expect(errors("App.tsx")).toBeGreaterThan(0);
});

test("a tree is complete after the errors TSUI recovers from", () => {
  const { program, diagnostics } = parseTsui("function A() @{ <a /> <b /> }\nconst z = 1;");
  expect(diagnostics.map((d) => d.message.slice(0, 8))).toEqual(["TSUI2011"]);
  expect(program.body).toMatchObject([
    { body: { body: [{ type: "JSXElement" }], render: { type: "JSXElement" } } },
    { type: "VariableDeclaration" },
  ]);
});

test("an error spans the part that is wrong", () => {
  const spans = (source: string) => parseTsui(source).diagnostics.map((d) => [d.start, d.end]);
  expect(spans("function A() @{ <a /> const x = 1; }")).toEqual([[22, 34]]);
  expect(spans("const a = <{reg[a + b]} />;")).toEqual([[16, 21]]);
});

test("an `@for` head binds its index, and assigns to a pattern without a declaration", () => {
  expect(render("function A() @{ @for ([a, b] of c; index i) { <a /> } }")).toMatchObject({
    left: { type: "ArrayPattern", elements: [{ name: "a" }, { name: "b" }] },
    index: { type: "Identifier", name: "i" },
    key: null,
  });
  const source = "function A() @{ @for (x of xs; index i) { <li>{x}{i}</li> } }";
  const { references } = parse(source, { path: "App.tsui", analyze: true });
  expect(references.map((reference) => [reference.name, reference.binding?.name ?? null])).toEqual([
    ["x", null],
    ["xs", null],
    ["x", null],
    ["i", "i"],
  ]);
});

test("a script is one text as written", () => {
  expect(render("function A() @{ <script>if (a < b) {}</script> }")).toMatchObject({
    children: [{ type: "JSXText", raw: "if (a < b) {}" }],
  });
});

test("a style element reads its CSS into nodes", () => {
  const style = render("function A() @{ <style>.a > b:hover, & p { color: red }</style> }");
  expect(style).toMatchObject({
    type: "JSXStyleElement",
    children: [
      {
        type: "StyleSheet",
        source: ".a > b:hover, & p { color: red }",
        children: [
          {
            type: "Rule",
            prelude: {
              type: "SelectorList",
              children: [
                {
                  type: "ComplexSelector",
                  children: [
                    {
                      type: "RelativeSelector",
                      combinator: null,
                      selectors: [{ type: "ClassSelector", name: "a" }],
                    },
                    {
                      combinator: { type: "Combinator", name: ">" },
                      selectors: [
                        { type: "TypeSelector", name: "b" },
                        { type: "PseudoClassSelector", name: "hover", args: null },
                      ],
                    },
                  ],
                },
                {
                  children: [
                    { selectors: [{ type: "NestingSelector", name: "&" }] },
                    { combinator: { name: " " }, selectors: [{ name: "p" }] },
                  ],
                },
              ],
            },
            block: { type: "Block", children: [{ property: "color", value: "red" }] },
          },
        ],
      },
    ],
  });
  expect(render("function A() @{ <style></style> }")).toMatchObject({
    children: [{ type: "StyleSheet", source: "", children: [] }],
  });
});

test("a style element keeps CSS it can't read as text", () => {
  const { program, diagnostics } = parseTsui("function A() @{ <style>.a { b: }</style> }");
  expect(diagnostics.map((d) => d.message)).toEqual(["TSUI3013: CSS Declaration cannot be empty"]);
  expect(program.body[0]).toMatchObject({
    body: { render: { type: "JSXElement", children: [{ type: "JSXText", raw: ".a { b: }" }] } },
  });
});

test("only a function's own code block has a directive prologue", () => {
  const { program } = parseTsui(`function A() @{ "use strict"; <div>@{ "x"; <b /> }</div> }`);
  expect(program.body[0]).toMatchObject({
    body: {
      body: [{ directive: "use strict" }],
      render: { children: [{ body: [{ type: "ExpressionStatement", directive: null }] }] },
    },
  });
});

test("a submodule's name is its identifier, escapes decoded", () => {
  expect(parseTsui("import { x } from s\\u0065rver;").program.body[0]).toMatchObject({
    source: { type: "Identifier", name: "server" },
  });
});
