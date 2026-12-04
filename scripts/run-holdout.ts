/** Runs the blind held-out set (scripts/holdout-queries.ts). Run: npx tsx scripts/run-holdout.ts */
import initialKbData from "../public/kb/tarun-kb.json";
import { runBotTurn } from "../src/engine/pybotEngine";
import type { TarunKnowledgeBase } from "../src/types/kb";
import { holdout } from "./holdout-queries";

const kb = initialKbData as unknown as TarunKnowledgeBase;
let pass = 0;
const fails: string[] = [];
const byCat: Record<string, [number, number]> = {};
for (const c of holdout) {
  const res = runBotTurn(c.q, { turns: [] }, kb);
  const r = res.reply.toLowerCase();
  const miss = c.exp.filter((k) => !r.includes(k.toLowerCase()));
  const bad = (c.not ?? []).filter((k) => r.includes(k.toLowerCase()));
  if (res.module === "fallback" && c.cat !== "oos") bad.push("<fallback on in-scope query>");
  if (c.cat === "oos" && /^custom_qa:(commercials|capability|freelance|why-hire)/.test(res.module)) bad.push(`<off-topic answered by ${res.module}>`);
  byCat[c.cat] ??= [0, 0];
  byCat[c.cat][1]++;
  if (!miss.length && !bad.length) { pass++; byCat[c.cat][0]++; }
  else fails.push(`[${c.cat}] "${c.q.slice(0, 70)}" → ${res.module} | miss ${JSON.stringify(miss)} bad ${JSON.stringify(bad)}\n      ${res.reply.slice(0, 120).replace(/\n/g, " ")}`);
}
console.log(`HOLDOUT: ${pass}/${holdout.length} (${((pass / holdout.length) * 100).toFixed(1)}%)`);
for (const [k, [p, n]] of Object.entries(byCat)) console.log(`  ${k.padEnd(14)} ${p}/${n}`);
console.log(`\nFailures (${fails.length}):`);
fails.forEach((f) => console.log("  " + f));
process.exitCode = fails.length ? 1 : 0;
