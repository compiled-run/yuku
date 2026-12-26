import { expect, test } from "bun:test";
import { core, parse } from "@markless/yuku";
import * as handedOn from "@markless/yuku/yuku";
import { type Node, Project, walk } from "@markless/yuku/yuku";
import * as handedOnUtils from "@markless/yuku/yuku/utils";
import * as yuku from "yuku";
import * as utils from "yuku/utils";

test("yuku and its utils are handed on as the same objects", () => {
  expect(Object.keys(handedOn).sort()).toEqual(Object.keys(yuku).sort());
  for (const [name, value] of Object.entries(yuku))
    expect(handedOn[name as keyof typeof yuku]).toBe(value as never);
  expect(Object.keys(handedOnUtils).sort()).toEqual(Object.keys(utils).sort());
  for (const [name, value] of Object.entries(utils))
    expect(handedOnUtils[name as keyof typeof utils]).toBe(value as never);
});

test("what is handed on reads TSUI, and its types know the TSUI nodes", () => {
  const source = "export const A = () => @{ @if (x) { <p /> } }";
  const file = new Project({ core }).set("/A.tsui", source);
  const own: yuku.SourceFile = file;
  const rendered = (node: Node) => (node.type === "JSXCodeBlock" ? node.render?.type : undefined);
  const found: unknown[] = [];
  walk(own.program, { JSXCodeBlock: (node) => void found.push(rendered(node)) });
  expect(found).toEqual(["JSXIfExpression"]);
  expect(parse(source).program.type).toBe(file.program.type);
});

test.each(["alone.ts", "alone-utils.ts"])("%s knows the TSUI nodes though it imports nothing else", (file) => {
  const { exitCode, stdout } = Bun.spawnSync(
    ["bunx", "tsc", "--ignoreConfig", "--noEmit", "--strict", "--module", "preserve", "--target", "esnext", "--types", "", `test/types/${file}`],
    { cwd: `${import.meta.dir}/..` },
  );
  expect(stdout.toString()).toBe("");
  expect(exitCode).toBe(0);
});
