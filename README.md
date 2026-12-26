# @markless/yuku

TSUI is TypeScript with user interface elements.

This package reads and prints `.tsui` files: a fast parser, analyzer, and printer, built on [Yuku](https://yuku.fyi).

Most of it is the work of [Arshad Yaseen](https://github.com/arshad-yaseen). He wrote Yuku, and he wrote [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx), the dialect this package is built from. [Jack Shelton](https://github.com/thejackshelton) maintains the package.

```bash
npm install @markless/yuku yuku
```

The guide and the playground are at [yuku.markless.dev](https://yuku.markless.dev).

## Use it with `yuku`

`@markless/yuku` is only the TSUI build of [Yuku](https://yuku.fyi). Use it together with [`yuku`](https://www.npmjs.com/package/yuku), and import everything else from `yuku` directly. If your project has no `.tsui` files, use `yuku` alone.

This is all of `@markless/yuku`:

| Export | What it is | When you need it |
| --- | --- | --- |
| `parse` | Parses TSUI into a Yuku `SourceFile` | Reading a `.tsui` file |
| `print` | Prints a TSUI file, or any node in one, back to source | Writing TSUI back out |
| `core` | The TSUI build of Yuku, a Yuku `Core` | Passing to Yuku APIs that take one, such as `new Project({ core })` |
| TSUI and CSS node types | `JSXCodeBlock`, `JSXForExpression`, `JSXStyleElement`, `CSSRule`, and the rest | Typing code that reads TSUI nodes |
| `@markless/yuku/yuku` | All of `yuku`, the same objects and types | A package others install, see [One copy of Yuku](#one-copy-of-yuku) |
| `@markless/yuku/yuku/utils` | All of `yuku/utils` | The same |
| `@markless/yuku/wasm` | Advanced. The TSUI WebAssembly as a base64 string | Rarely: building your own `Core` from `yuku`. See [Advanced](#advanced-your-own-core) |
| `@markless/yuku/yuku-tsui.wasm` | Advanced. The WebAssembly file | Rarely: serving the binary yourself |

Everything else comes from `yuku`:

| From `yuku` | Docs |
| --- | --- |
| `Project`, to analyze many files and follow imports between them | [Projects](https://yuku.fyi/javascript/semantic/#projects) |
| `walk`, to visit and edit nodes | [Walk and build](https://yuku.fyi/javascript/walk/) |
| `b`, to build nodes | [Build](https://yuku.fyi/javascript/walk/#build) |
| `BindingFlags`, to test a binding's kind | [Bindings](https://yuku.fyi/javascript/semantic/#bindings) |
| `Core`, to run a build of Yuku | [From JavaScript](https://yuku.fyi/parser/dialect/#from-javascript) |
| The types `SourceFile`, `Binding`, `Reference`, `Scope` | [Semantic analysis](https://yuku.fyi/javascript/semantic/) |
| The types `ParseOptions` and `PrintOptions` | [Parse options](https://yuku.fyi/javascript/parse/#options) and [Print](https://yuku.fyi/javascript/print/) |

## Why

**Standard output.** You get an ESTree, the format most JavaScript tools already read, with a few extra nodes for TSUI and for the CSS in every `<style>`. Common TSUI mistakes have a fixed code, such as `TSUI1001` for a tag that is never closed, so your tools can look for the code instead of the message.

**Tested.** Every one of the 2,823 sources in the [test suite](test/suite) parses and prints back the same, or reports an error where it should.

**Anywhere.** A native addon in Node.js 16.4 or newer, Bun, and Deno on macOS, Linux, and Windows, and WebAssembly in Workers, browsers, and everywhere else.

## Usage

```ts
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

`parse` returns a Yuku [`SourceFile`](https://yuku.fyi/javascript/parse/): an ESTree program with TSUI's own nodes, every comment, and every diagnostic. It never throws: errors are in `diagnostics`, many with a code such as `TSUI1001`. With `analyze: true` the file also has its scopes, bindings, references, imports, and exports. It takes Yuku's options except `lang` and `core`, and `preserveParens` defaults to `false`.

`print` prints a file, or any node in one, back to TSUI, with Yuku's print options. It keeps TypeScript as written.

`core` is the TSUI build of Yuku, for Yuku APIs that take one. A `Project` links the imports and exports of many files:

```ts
import { core } from "@markless/yuku";
import { Project } from "yuku";

const project = new Project({ core });
project.set("/src/Button.tsui", `export function Button({ label }) @{ <button>{label}</button> }`);
const app = project.set("/src/App.tsui", `import { Button } from "./Button.tsui";\nexport function App() @{ <Button label="Save" /> }`);

app.rootScope.find("Button")?.definition()?.file.path; // "/src/Button.tsui"
```

## One copy of Yuku

The TSUI node types are added to the types of the `yuku` this package is installed with. An install can hold several copies of `yuku`, for example after an update from an older lockfile, and then `import { walk } from "yuku"` can find one that does not know them. Its `walk` then throws on the first TSUI node.

If you write a package that others install, import Yuku from here. It is always the right copy:

```ts
import { core } from "@markless/yuku";
import { Project, walk, type Node } from "@markless/yuku/yuku";
import { is } from "@markless/yuku/yuku/utils";
```

In an app of your own, `yuku` is fine.

## Built on Yuku

[Yuku](https://github.com/yuku-toolchain/yuku) is a JavaScript and TypeScript compiler toolchain written in Zig, documented at [yuku.fyi](https://yuku.fyi). TSUI is a Yuku dialect: [`src/tsui_core.zig`](src/tsui_core.zig) reads TSUI's syntax, [`src/tsui_css.zig`](src/tsui_css.zig) the CSS of each `<style>`, and [`src/tsui_print.zig`](src/tsui_print.zig) prints both back. Yuku parses, analyzes, and prints the JavaScript and TypeScript around them.

## Zig

The same parser is a Zig module:

```bash
zig fetch --save git+https://github.com/compiled-run/yuku.git
```

```zig
// build.zig
const tsui = b.dependency("yuku_tsui", .{ .target = target, .optimize = optimize });
my_module.addImport("parser", tsui.module("parser"));
```

```zig
var tree = try parser.parse(allocator, source, .{ .lang = .tsx, .dialect = true });
defer tree.deinit();
```

## Advanced: your own core

Most projects never need this. `parse`, `print`, and `core` load the TSUI parser on their own: the native addon in Node.js, Bun, and Deno, with the WebAssembly as the fallback, the WebAssembly embedded in the package in browsers, and the `.wasm` file in Workers and edge runtimes. Nothing needs importing to parse or print.

Two extra exports are for building your own `Core` from `yuku` or serving the binary yourself. `@markless/yuku/wasm` is the TSUI WebAssembly as a base64 string, the same copy of the bytes `core` uses, and `@markless/yuku/yuku-tsui.wasm` is the file. For example, a browser bundle that also imports `yuku` can give yuku's own default core the TSUI binary, so it ships one parser binary instead of two.

```ts
import wasm from "@markless/yuku/wasm";
import { Core, parse } from "yuku";

const core = new Core({ wasm });
parse("export const A = () => @{ <p /> }", { path: "A.tsui", core });
```

## Development

Needs [Zig](https://ziglang.org) 0.17 and [Bun](https://bun.sh). `build.zig.zon` pins [Yuku](https://github.com/yuku-toolchain/yuku) to the commit of the `yuku` version in `package.json`, and `zig build` fetches it. To work on both, check Yuku out next to this repository and set `.yuku = .{ .path = "../yuku" }` in `build.zig.zon`.

```bash
bun install
bun run build      # zig build && tsdown: the WebAssembly and a native addon for each platform
bun run typecheck
bun run test       # builds, then runs the Zig tests and the Bun tests
bun run bench      # times the parser on the test suite
```

Every source that parses is printed, parsed again, and must print the same code.

## Other frameworks

TSUI is made for Markless today. If you'd like to build your own framework on it, [open an issue](https://github.com/compiled-run/yuku/issues). I'm happy to make it a shared standard.

## Credits

[Arshad Yaseen](https://github.com/arshad-yaseen) wrote Yuku and the dialect this package is built from, [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx). Most of this package is his work. Thank you, Arshad.

## License

[MIT](LICENSE)

## Where TSUI comes from

TSUI is derived from TSRX, as it was in December 2026, and keeps its TypeScript-based syntax.
