const icon = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`

export default {
  title: 'Yuku for TSUI',
  description:
    'A fast TSUI parser, analyzer, and printer, built on Yuku. Native in Node.js, Bun, and Deno, and WebAssembly in Workers and browsers.',
  origin: 'https://yuku.markless.dev',
  repository: 'https://github.com/compiled-run/yuku',
  playground: '/playground',
  nav: [
    { text: 'Guide', link: '/guide/quick-start' },
    { text: 'Playground', link: '/playground' },
    { text: 'Reference', link: '/reference/api' },
    { text: 'GitHub', link: 'https://github.com/compiled-run/yuku' },
  ],
  sidebar: [
    {
      text: 'Start here',
      items: [
        { text: 'Quick start', link: '/guide/quick-start' },
      ],
    },
    {
      text: 'Work with code',
      items: [
        { text: 'Parse', link: '/guide/parse' },
        { text: 'Analyze', link: '/guide/analyze' },
        { text: 'Print', link: '/guide/print' },
        { text: 'Diagnostics', link: '/guide/diagnostics' },
      ],
    },
    {
      text: 'Under the hood',
      items: [
        { text: 'How it works', link: '/architecture/how-it-works' },
      ],
    },
    {
      text: 'Reference',
      items: [
        { text: 'API', link: '/reference/api' },
        { text: 'Runtimes', link: '/reference/runtimes' },
      ],
    },
  ],
  hero: {
    name: 'Yuku for TSUI',
    text: 'Parse, analyze and print TSUI with the Yuku parser',
    tagline:
      'The TSUI build of Yuku: <code>parse</code>, <code>print</code>, and <code>core</code>. Use <code>yuku</code> with it for <code>Project</code>, <code>walk</code>, and the rest. With no <code>.tsui</code> files, use <code>yuku</code> alone.',
    actions: [
      { theme: 'brand', text: 'Quick start', link: '/guide/quick-start' },
      { theme: 'alt', text: 'Open the playground', link: '/playground' },
    ],
  },
  features: [
    {
      icon: icon('<path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/>'),
      title: 'Use it with <a href="https://yuku.fyi">yuku</a>',
      details:
        '<code>@markless/yuku</code> is only the TSUI build of Yuku. Import <code>Project</code>, <code>walk</code>, <code>b</code>, <code>BindingFlags</code>, <code>Core</code>, and the types from <code>yuku</code>. <a href="/reference/api">Every export</a>',
    },
    {
      icon: icon('<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z"/>'),
      title: 'Tested',
      details:
        'The test suite has {{suiteTotal}} sources. Each one that parses is printed, parsed again, and must print the same code. <a href="/architecture/how-it-works#correct">How it is tested</a>',
    },
    {
      icon: icon('<path d="M8 3.5H7a2 2 0 0 0-2 2V10a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4.5a2 2 0 0 0 2 2h1"/><path d="M16 20.5h1a2 2 0 0 0 2-2V14a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5.5a2 2 0 0 0-2-2h-1"/>'),
      title: 'Standard node types',
      details:
        'ESTree, and TypeScript-ESTree for types, with a few nodes of its own for TSUI, a CSS tree for every style element, and fixed codes for common errors. <a href="/guide/parse">The nodes</a>',
    },
    {
      icon: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
      title: 'Runs everywhere',
      details:
        'A native addon in Node.js 16.4 or newer, Bun, and Deno on macOS, Linux, and Windows, and WebAssembly in Workers and browsers. <a href="/reference/runtimes">Runtimes</a>',
    },
    {
      icon: icon('<path d="M7 20V8m0 0L3.5 11.5M7 8l3.5 3.5M17 4v12m0 0 3.5-3.5M17 16l-3.5-3.5"/>'),
      title: 'Back to source',
      details:
        'Print a file, or any node, back to TSUI, with formatting, minification, and source maps.',
    },
    {
      icon: icon('<path d="M21 8.5v7a2 2 0 0 1-1 1.73l-6 3.5a2 2 0 0 1-2 0l-6-3.5A2 2 0 0 1 5 15.5v-7a2 2 0 0 1 1-1.73l6-3.5a2 2 0 0 1 2 0l6 3.5a2 2 0 0 1 1 1.73Z"/><path d="m5.3 7.3 7.7 4.5 7.7-4.5M13 21.5V11.8"/>'),
      title: 'A <a href="https://yuku.fyi/parser/dialect/">Yuku dialect</a>',
      details:
        'TSUI and the CSS of its style elements are Zig compiled into Yuku. Yuku parses, analyzes, and prints the JavaScript and TypeScript around them. <a href="/architecture/how-it-works">How it works</a>',
    },
  ],
}
