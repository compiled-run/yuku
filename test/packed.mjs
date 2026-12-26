// Run by the checks in a folder that holds only the installed package.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { parse, print } from "@markless/yuku";
import * as handedOn from "@markless/yuku/yuku";
import * as handedOnUtils from "@markless/yuku/yuku/utils";

const native = `dist/native/${process.platform}-${process.arch}.node`;
const root = new URL("node_modules/@markless/yuku/", import.meta.url);
// the package falls back to WebAssembly without a word, so load the addon by itself first
createRequire(import.meta.url)(new URL(native, root).pathname.replace(/^\/(?=[A-Z]:)/, ""));

writeFileSync("App.tsui", "export function App({ name }) @{ <p>{name}</p> }\n");
const file = parse(readFileSync("App.tsui", "utf8"), { path: "App.tsui", analyze: true });
assert.deepEqual(file.diagnostics, []);
assert.ok(file.rootScope.find("App"));
assert.match(print(file).code, /<p>\{name\}<\/p>/);
const own = (path) => import(pathToFileURL(createRequire(new URL("package.json", root)).resolve(path)).href);
assert.deepEqual({ ...handedOn }, { ...(await own("yuku")) });
assert.deepEqual({ ...handedOnUtils }, { ...(await own("yuku/utils")) });
console.log("read and printed App.tsui on", process.platform, process.arch, process.version);
