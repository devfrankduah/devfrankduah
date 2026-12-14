import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MIN_MERGED_PRS, THEMES, drawRain, fillMergedPrs, weeklyCounts } from "./rain.mjs";

const year = Array.from({ length: 53 }, (_, i) => (i % 5) * 40);

test("a year of weeks is one column each, a busier week longer and faster", () => {
  const svg = drawRain(year, THEMES.dark);
  assert.equal(svg.match(/class="c"/g).length, 53);
  const columns = [...svg.matchAll(/data-glyphs="(\d+)" style="--d:([\d.]+)s/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.ok(columns[4][0] > columns[0][0]);
  assert.ok(columns[4][1] < columns[0][1]);
});

test("the same weeks draw the same header", () => {
  assert.equal(drawRain(year, THEMES.light), drawRain(year, THEMES.light));
});

test("the moving header stops for reduced motion, and the still one never moves", () => {
  assert.match(drawRain(year, THEMES.dark), /prefers-reduced-motion: reduce\)\{\.c\{animation:none\}/);
  const still = drawRain(year, THEMES.dark, { still: true });
  assert.doesNotMatch(still, /@keyframes|animation/);
  assert.match(still, /<title id="t">Frank Duah\./);
});

test("a calendar short of a year is refused", () => {
  assert.throws(() => weeklyCounts({ weeks: [] }), /not a year/);
});

test("the merged count fills its markers and never goes below what was verified", () => {
  const readme = "with <!--merged-prs-->73<!--/merged-prs--> [merged pull requests]";
  assert.match(fillMergedPrs(readme, 80), /-->80<!--/);
  assert.equal(fillMergedPrs(readme, MIN_MERGED_PRS - 1), readme);
  assert.throws(() => fillMergedPrs("no markers", 80), /markers/);
});

test("the README keeps its markers, alt text on every image, and no dashes", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /<!--merged-prs-->\d+<!--\/merged-prs-->/);
  for (const img of readme.match(/<img\b[^>]*>/g) ?? []) assert.match(img, /\salt="[^"]{20,}"/);
  assert.doesNotMatch(readme, /[–—]| - /);
  assert.doesNotMatch(readme, /Cleave|Winnow/);
});

test("every glyph is escaped, so the SVG is strict XML an image can load", () => {
  for (const still of [false, true]) {
    const svg = drawRain(year, THEMES.dark, { still });
    assert.doesNotMatch(svg, /<(?!\/?(svg|title|style|rect|g|text)\b)/);
    assert.doesNotMatch(svg, /&(?!(lt|gt|amp);)/);
  }
});
