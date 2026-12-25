# Agent instructions

Write changes the way Yuku is written: the grammar in Zig (`src/tsui_core.zig` for TSUI, `src/tsui_css.zig` for the CSS of `<style>`, `src/tsui_print.zig` for printing both), a thin TypeScript layer (`src/index.ts`, and `src/core/` for the native addons and the WebAssembly), no runtime dependency beyond Yuku, short comments only where the code can't say why, and a test in `test/` for every fix: `test/parse.zig` for the Zig module, `test/*.test.ts` for the package. [Yuku's AGENTS.md](https://github.com/yuku-toolchain/yuku/blob/main/AGENTS.md) is the rulebook.

Every source in `test/suite/pass` must parse and print back the same, and every source in `test/suite/fail` must report an error. A change that makes parsing slower needs `bun run bench` numbers before and after, on a quiet machine.
