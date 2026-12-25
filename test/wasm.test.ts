import { expect, test } from "bun:test";
import wasm from "@markless/yuku/wasm";
import { Core, parse } from "yuku";

test("@markless/yuku/wasm is the TSUI core as base64 WebAssembly", () => {
  const file = parse("export function A() @{ <p>{1}</p> }", { path: "A.tsui", core: new Core({ wasm }) });
  expect(file.diagnostics).toEqual([]);
  const fn = file.program.body[0] as unknown as { declaration: { body: { type: string } } };
  expect(fn.declaration.body.type).toBe("JSXCodeBlock");
});
