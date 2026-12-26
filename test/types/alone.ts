// Checked by yuku.test.ts as a program of its own: it imports nothing but what is handed on.
import { type Node, walk } from "@markless/yuku/yuku";

export const styles = (root: Node): string[] => {
  const found: string[] = [];
  walk(root, { JSXStyleElement: (node) => void found.push(node.type) });
  return found;
};
export const isStyle = (node: Node): boolean => node.type === "JSXStyleElement";
