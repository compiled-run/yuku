import { readdirSync, readFileSync } from "node:fs";
import { Bench } from "tinybench";
import { parse } from "@markless/yuku";

const FIXTURES = new URL("../test/suite/pass/", import.meta.url);
const files = readdirSync(FIXTURES).map((name) => ({
  name,
  source: readFileSync(new URL(name, FIXTURES), "utf8"),
}));

const bench = new Bench({ time: 5000, warmupTime: 1000 });
bench.add("parse", () => {
  // reading `program` builds the AST
  for (const { name, source } of files) parse(source, { path: name }).program;
});
await bench.run();
const { result } = bench.tasks[0]!;
if (result.state !== "completed") throw new Error("the benchmark did not complete");
console.log(`${((result.latency.p50 * 1000) / files.length).toFixed(1)} µs per file, ${files.length} files`);
