// Checked by yuku.test.ts as a program of its own, like alone.ts.
import type { is } from "@markless/yuku/yuku/utils";

// What `is` takes is any node, the TSUI ones included.
type Taken = NonNullable<Parameters<typeof is.JSXElement>[0]>;
export const type: Taken["type"] = "JSXStyleElement";
