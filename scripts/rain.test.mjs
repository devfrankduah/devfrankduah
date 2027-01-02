import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { HEADER_TITLE, MIN_MERGED_PRS, THEMES, contributionGrid, drawRain, fillMergedPrs, levels } from "./rain.mjs";

// 53 weeks: every fifth one dry, the rest busier as they go, the first week starting on a Thursday.
const grid = Array.from({ length: 53 }, (_, w) =>
  Array.from({ length: 7 }, (_, d) => (w === 0 && d < 4 ? null : w % 5 === 0 ? 0 : (w % 5) * (d + 1))),
);

test("each week is a column of the graph, and only a week with contributions rains", () => {
  const svg = drawRain(grid, THEMES.dark);
  assert.equal(svg.match(/class="w"/g).length, 53);
  const dry = grid.filter((days) => days.every((n) => !n)).length;
  assert.equal(svg.match(/class="c"/g).length, 53 - dry);
  assert.equal(svg.match(/class="s"/g).length, 53 - dry);
  // The first week's four days outside the year draw no square.
  assert.equal(svg.match(/<g class="w" style="--i:0">(.*?)<\/g>/)[1].match(/<rect/g).length, 3);
});

test("a busier week rains longer and falls faster, and lands where its column starts", () => {
  const svg = drawRain(grid, THEMES.dark);
  const columns = [...svg.matchAll(/data-glyphs="(\d+)" style="--d:([\d.]+)s/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const quiet = columns[0];
  const busy = columns[3];
  assert.ok(busy[0] > quiet[0]);
  assert.ok(busy[1] < quiet[1]);
  // A drop and the flash it makes on landing share one clock.
  const drop = svg.match(/class="c" data-glyphs="\d+" style="(--d:[\d.]+s;--o:-[\d.]+s)/)[1];
  assert.match(svg, new RegExp(`class="s"[^>]*style="${drop}"`));
});

test("the squares are shaded at GitHub's quartiles, empty days faint", () => {
  const level = levels([[0, 1, 2, 3, 4, 5, 6, 7, 8]]);
  // Busy days 1 to 8 split at 3, 5 and 7.
  assert.deepEqual([0, 1, 4, 6, 8, null].map(level), [0, 1, 2, 3, 4, null]);
});

test("the year's total is the sum of its days", () => {
  const total = grid.flat().reduce((sum, n) => sum + (n ?? 0), 0);
  assert.match(drawRain(grid, THEMES.light), new RegExp(`>${total.toLocaleString("en-US")} contributions in the last year<`));
});

test("the same calendar draws the same header", () => {
  assert.equal(drawRain(grid, THEMES.light), drawRain(grid, THEMES.light));
});

test("the moving header stops for reduced motion, and the still one never moves", () => {
  assert.match(drawRain(grid, THEMES.dark), /prefers-reduced-motion: reduce\)\{\.c,\.s,\.w\{animation:none\}/);
  const still = drawRain(grid, THEMES.dark, { still: true });
  assert.doesNotMatch(still, /@keyframes|animation|class="s"/);
  assert.match(still, /<title id="t">Frank Duah\./);
});

test("the calendar is read by weekday, and a calendar short of a year is refused", () => {
  const week = { contributionDays: [{ weekday: 3, contributionCount: 2 }, { weekday: 6, contributionCount: 5 }] };
  const read = contributionGrid({ weeks: Array(52).fill(week) });
  assert.deepEqual(read[0], [null, null, null, 2, null, null, 5]);
  assert.throws(() => contributionGrid({ weeks: [] }), /not a year/);
});

test("the merged count fills its markers and never goes below what was verified", () => {
  const readme = "with <!--merged-prs-->73<!--/merged-prs--> [merged pull requests]";
  assert.match(fillMergedPrs(readme, 80), /-->80<!--/);
  assert.equal(fillMergedPrs(readme, MIN_MERGED_PRS - 1), readme);
  assert.throws(() => fillMergedPrs("no markers", 80), /markers/);
});

test("the README keeps its markers, alt text matching the header, and no dashes", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /<!--merged-prs-->\d+<!--\/merged-prs-->/);
  for (const img of readme.match(/<img\b[^>]*>/g) ?? []) assert.match(img, /\salt="[^"]{20,}"/);
  assert.ok(readme.includes(`alt="${HEADER_TITLE}"`));
  assert.doesNotMatch(readme, /[–—]| - /);
  assert.doesNotMatch(readme, /ablation/);
  // Public since 2027-01-01.
  assert.match(readme, /\[agentbounds\]\(https:\/\/github\.com\/devfrankduah\/agentbounds\)/);
});

test("the SVG is strict XML an image can load", () => {
  for (const still of [false, true]) {
    const svg = drawRain(grid, THEMES.dark, { still });
    assert.doesNotMatch(svg, /<(?!\/?(svg|title|style|defs|clipPath|linearGradient|stop|rect|g|text)\b)/);
    assert.doesNotMatch(svg, /&(?!(lt|gt|amp);)/);
  }
});
