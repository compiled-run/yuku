---
title: Diagnostics
description: The shape of a diagnostic, and the TSUI error codes.
---

# Diagnostics

`parse` never throws. Every error it finds is in `diagnostics`, and the program holds everything it could read around them.

```js
import { parse } from "@markless/yuku";

const { diagnostics } = parse(`export function Pair() @{ <h1>Title</h1> <p>Body</p> }`, { path: "Pair.tsui" });

diagnostics[0];
// {
//   severity: "error",
//   message: "TSUI2011: A code block renders a single node; wrap multiple nodes or text in a fragment '<>…</>'.",
//   path: "Pair.tsui",
//   start: 41,
//   end: 52,
//   labels: [],
//   help: null
// }
```

| Field | Is |
| --- | --- |
| `severity` | `"error"`, `"warning"`, `"hint"`, or `"info"` |
| `message` | What went wrong. A TSUI error starts with its code |
| `path` | The `path` option, or `null` |
| `start`, `end` | UTF-16 offsets into the source, like the offsets of nodes |
| `labels` | Related spans, each `{ start, end, message }` |
| `help` | A hint, or `null` |

Errors in the JavaScript and TypeScript around TSUI are Yuku's, without a code. `file.locate(start)` gives the line and column of one. `semanticErrors: true` also reports the early errors that need scopes, such as a `let` declared twice.

## TSUI codes

The examples below are parsed when this site is built, and the build fails if one stops reporting its code.

| Code | Means |
| --- | --- |
| `TSUI1001` | A tag that is never closed |
| `TSUI1002` | A closing tag that does not match its opening tag |
| `TSUI1004` | A `<script>` body holds `</script`, which would end it in HTML |
| `TSUI1005` | A namespaced element, such as `<svg:rect>` |
| `TSUI1006` | A spread as an attribute value, instead of a spread attribute `{...props}` |
| `TSUI1007` | A semicolon inside an expression container |
| `TSUI1008` | A control-flow directive without its `{` |
| `TSUI1009` | A clause written without its `@`, such as `else` after an `@if` block |
| `TSUI1010` | An `@try` with neither `@pending` nor `@catch` |
| `TSUI1011` | An `@for` whose `index` has no name, or comes after `key` |
| `TSUI1012` | A clause such as `@else` or `@empty` in the wrong place |
| `TSUI2001` | A `return` inside a template |
| `TSUI2008` | A `break` inside an `@case` |
| `TSUI2009` | A `return` inside an `@case` |
| `TSUI2011` | A code block that renders more than one node |
| `TSUI2012` | A statement after a code block's output |
| `TSUI2014` | A dynamic tag that is not an identifier, a member access, or a string |
| `TSUI2015` | An `@for` that is not a `for...of` |
| `TSUI2033` | A dynamic tag with type arguments, such as `<{Tag}<T>>` |

```tsui error=TSUI1009
export function Toggle({ on }) @{
  @if (on) { <b>On</b> } else { <i>Off</i> }
}
```

```tsui error=TSUI2011
export function Pair() @{
  <h1>Title</h1>
  <p>Body</p>
}
```

Wrap the two in a fragment, and the code block renders one node:

```tsui
export function Pair() @{
  <>
    <h1>Title</h1>
    <p>Body</p>
  </>
}
```

```tsui error=TSUI2012
export function Late() @{
  <p>Ready</p>
  const ready = true;
}
```

```tsui error=TSUI2015
export function Keys({ object }) @{
  @for (const key in object) { <li>{key}</li> }
}
```

## Show them

A diagnostic's offsets are UTF-16, as JavaScript strings index, so `source.slice(start, end)` is the code it points at. A line and column come from the text before it:

```js
for (const { message, start } of diagnostics) {
  const before = source.slice(0, start);
  const line = before.split("\n").length;
  const column = start - before.lastIndexOf("\n");
  console.log(`${line}:${column} ${message}`);
}
```
