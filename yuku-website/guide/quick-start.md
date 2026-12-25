---
title: Quick start
description: Parse a component, find a binding, and print it back.
---

# Quick start

`@markless/yuku` is a fast TSUI parser, analyzer, and printer, built on [Yuku](https://yuku.fyi).

## Install

The package is not on npm yet. Until it is, build it from [the repository](https://github.com/compiled-run/yuku), as [Work on it](/architecture/how-it-works#work-on-it) describes.

Use it together with [`yuku`](https://www.npmjs.com/package/yuku). `@markless/yuku` is only the TSUI build of Yuku: `parse`, `print`, and `core`. Everything else, such as `Project`, `walk`, `b`, `BindingFlags`, and the types, comes from `yuku`, so import it from there. If your project has no `.tsui` files, use `yuku` alone. [API](/reference/api) lists both.

It runs a native addon in Node.js 16.4 or newer, Bun, and Deno on macOS, Linux, and Windows, and WebAssembly in Workers, browsers, and everywhere else. The addons and the WebAssembly are all in the package, so there is nothing to compile. See [Runtimes](/reference/runtimes).

## Parse, analyze, print

```js
import { parse, print } from "@markless/yuku";

const source = `export const List = ({ items }) => @{
  @for (const item of items; key item.id) {
    <li>{item.name}</li>
  } @empty {
    <p>Nothing yet</p>
  }
}`;

const file = parse(source, { analyze: true });

file.program;
file.diagnostics;
file.rootScope.find("List");

print(file).code;
```

- `parse` returns a file: an ESTree program, with TSUI's own node types, and every diagnostic. It never throws: errors are in `diagnostics`, many with a code such as `TSUI1001`.
- `analyze: true` also builds Yuku's semantic model: scopes, bindings, references, imports, and exports.
- `print` prints the file, or any node in it, back to TSUI.

The arrow above renders a `JSXCodeBlock` whose output is a `JSXForExpression`. Paste it into the [playground](/playground) to see the whole tree.

## Where next

| To | Read |
| --- | --- |
| Read a file and walk its tree | [Parse](/guide/parse) |
| Resolve names, in one file or across files | [Analyze](/guide/analyze) |
| Print a changed tree, or emit a source map | [Print](/guide/print) |
| Show errors with their codes | [Diagnostics](/guide/diagnostics) |
| See how it is built | [How it works](/architecture/how-it-works) |
