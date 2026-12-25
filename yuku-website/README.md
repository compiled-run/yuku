# yuku.markless.dev

The site for `@markless/yuku`: Markdown pages, a static-site generator, and a playground that runs the package in the browser. It needs Node.js 24 and Bun.

```sh
cd yuku-website
bun install
node build.mjs     # writes dist/
node serve.mjs     # serves dist/ at http://127.0.0.1:4519/
node verify.mjs    # opens every page in Chrome and runs the editor and the playground
```

| To change | Edit |
| --- | --- |
| A page | `guide/`, `reference/`, or `architecture/`, and its entry in `site.config.mjs` |
| Navigation, the home page text | `site.config.mjs` |
| The home editor and the playground examples | `demo-sources.mjs` |
| Layout and generated parts of pages | `build.mjs` |
| Styles and the browser code | `assets/` |

The site uses the `@markless/yuku` built in this repository, because the package is not on npm yet: run `bun install` and `bun run build` in the repository first.

The build fails rather than publish something untrue: every `tsui` fence must parse, or report the code its `error` flag names (`error=TSUI1001`, for example), unless marked `no-playground`; every demo source must parse as `demo-sources.mjs` says; and the native addons it counts must be in `../dist`. `{{name}}` in a page is one of those numbers. `include: ../docs/x.md` in a page's front matter publishes a document of the repository as that page.

The site is meant for yuku.markless.dev. Nothing deploys it yet; `vercel.json` holds its headers.
