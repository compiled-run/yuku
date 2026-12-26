---
title: API
description: Every export of @markless/yuku, with its signature and the TSUI and CSS node types.
---

# API

`@markless/yuku` is only the TSUI build of [Yuku](https://yuku.fyi). Use `yuku` together with it, and import everything else from `yuku` directly. If your project has no `.tsui` files, use `yuku` alone.

```bash
npm install @markless/yuku yuku
```

## @markless/yuku

This is all of it:

| Export | What it is | When you need it |
| --- | --- | --- |
| `parse` | Parses TSUI into a Yuku `SourceFile` | Reading a `.tsui` file |
| `print` | Prints a TSUI file, or any node in one, back to source | Writing TSUI back out |
| `core` | The TSUI build of Yuku, a Yuku `Core` | Passing to Yuku APIs that take one, such as `new Project({ core })` |
| TSUI and CSS node types | `JSXCodeBlock`, `JSXForExpression`, `JSXStyleElement`, `CSSRule`, and the rest | Typing code that reads TSUI nodes |
| `@markless/yuku/yuku` | All of `yuku`, the same objects and types | A package others install, see [One copy of Yuku](#one-copy-of-yuku) |
| `@markless/yuku/yuku/utils` | All of `yuku/utils` | The same |
| `@markless/yuku/wasm` | Advanced. The TSUI WebAssembly as a base64 string | Rarely: building your own `Core` from `yuku`. See [Advanced: your own core](#advanced-your-own-core) |
| `@markless/yuku/yuku-tsui.wasm` | Advanced. The WebAssembly file | Rarely: serving the binary yourself |

```ts
import { core, parse, print } from "@markless/yuku";
```

| Export | Signature |
| --- | --- |
| `parse` | `parse(source: string \| Uint8Array, options?: Omit<ParseOptions, "lang" \| "core">): SourceFile` |
| `print` | `print(target: SourceFile \| Node, options?: Omit<PrintOptions, "core">): PrintResult` |
| `core` | `Core` |

`parse` defaults `preserveParens` to `false`. The guides cover each: [Parse](/guide/parse), [Analyze](/guide/analyze), and [Print](/guide/print).

## From yuku

| From `yuku` | Docs |
| --- | --- |
| `Project`, to analyze many files and follow imports between them | [Projects](https://yuku.fyi/javascript/semantic/#projects) |
| `walk`, to visit and edit nodes | [Walk and build](https://yuku.fyi/javascript/walk/) |
| `b`, to build nodes | [Build](https://yuku.fyi/javascript/walk/#build) |
| `BindingFlags`, to test a binding's kind | [Bindings](https://yuku.fyi/javascript/semantic/#bindings) |
| `Core`, to run a build of Yuku | [From JavaScript](https://yuku.fyi/parser/dialect/#from-javascript) |
| The types `SourceFile`, `Binding`, `Reference`, `Scope` | [Semantic analysis](https://yuku.fyi/javascript/semantic/) |
| The types `ParseOptions` and `PrintOptions` | [Parse options](https://yuku.fyi/javascript/parse/#options) and [Print](https://yuku.fyi/javascript/print/) |

`Node` and `PrintResult` are Yuku's types too.

## One copy of Yuku

The TSUI node types are added to the types of the `yuku` this package is installed with. An install can hold several copies of `yuku`, for example after an update from an older lockfile, and then `import { walk } from "yuku"` can find one that does not know them. Its `walk` then throws on the first TSUI node.

If you write a package that others install, import Yuku from here. It is always the right copy:

```ts
import { core } from "@markless/yuku";
import { Project, walk, type Node } from "@markless/yuku/yuku";
import { is } from "@markless/yuku/yuku/utils";
```

In an app of your own, `yuku` is fine.

## Types

`@markless/yuku` exports the types of TSUI's nodes and of the CSS nodes in a `<style>`. It adds them to Yuku's `DialectNodes`, so Yuku's `Node`, `node.type` checks, and `walk` visitors know them. Import Yuku's own types, such as `SourceFile`, `Binding`, and `Scope`, from `yuku`.

<!-- block:tsui-types -->

These are read from [`src/ast.ts`](https://github.com/compiled-run/yuku/blob/main/src/ast.ts). The `statementType` of each directive names the standard statement it reads like.

## Advanced: your own core

Most projects never need this. `parse`, `print`, and `core` load the TSUI parser on their own: the native addon in Node.js, Bun, and Deno, with the WebAssembly as the fallback, the WebAssembly embedded in the package in browsers, and the `.wasm` file in Workers and edge runtimes. Nothing needs importing to parse or print.

Two extra exports are for building your own `Core` from `yuku` or serving the binary yourself. `@markless/yuku/wasm` is the TSUI WebAssembly as a base64 string, the same copy of the bytes `core` uses, and `@markless/yuku/yuku-tsui.wasm` is the file. For example, a browser bundle that also imports `yuku` can give yuku's own default core the TSUI binary, so it ships one parser binary instead of two.

```ts
import wasm from "@markless/yuku/wasm";
import { Core, parse } from "yuku";

const core = new Core({ wasm });
parse("export const A = () => @{ <p /> }", { path: "A.tsui", core });
```
