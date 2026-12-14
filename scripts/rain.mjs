// The profile header: a rain of code, one falling column per week of public GitHub contributions.
// Pure functions only, so the tests can run them without the network.

export const THEMES = {
  dark: { bg: "#0E0E10", fg: "#F5F2EC", muted: "#8A8A8C", accent: "#E8FF34" },
  light: { bg: "#F2EFE9", fg: "#1A1A1D", muted: "#66625C", accent: "#1A6B3C" },
};

// The count the site has already verified; a lower answer from the search is a broken answer.
export const MIN_MERGED_PRS = 66;

export const HEADER_TITLE =
  "Frank Duah. I build LLM systems and test how far you can trust them. Behind it, a rain of code: one falling column per week of my public GitHub contributions over the last year, busier weeks falling faster.";

const W = 1000;
const H = 240;
const GLYPHS = "{}()[]=>λ01;:<>/*+#".split("");
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const round1 = (n) => Math.round(n * 10) / 10;
// An SVG loaded as an image is parsed as strict XML, where a bare < breaks the whole file.
const escapeXml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function weeklyCounts(calendar) {
  const weeks = (calendar?.weeks ?? []).map((week) =>
    week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
  );
  if (weeks.length < 50) throw new Error(`the calendar held ${weeks.length} weeks, not a year`);
  return weeks;
}

export function drawRain(weeks, theme, { still = false } = {}) {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const busiest = Math.max(1, ...weeks);
  const columnWidth = W / weeks.length;
  let columns = "";
  weeks.forEach((count, index) => {
    const share = Math.sqrt(count / busiest);
    const length = Math.max(2, Math.round(3 + 13 * share));
    const seconds = round1(9 - 6 * share);
    const x = round1(index * columnWidth + columnWidth / 2);
    let glyphs = "";
    for (let k = 0; k < length; k += 1) {
      const head = k === length - 1;
      const glyph = escapeXml(GLYPHS[Math.floor(random() * GLYPHS.length)]);
      glyphs += `<text x="${x}" y="${k * 15}" fill="${head ? theme.accent : theme.fg}" opacity="${head ? 1 : round1(0.12 + 0.55 * (k / length))}">${glyph}</text>`;
    }
    const startY = round1(-length * 15 + random() * (H + length * 15));
    const delay = round1(random() * seconds);
    columns += `<g class="c" data-glyphs="${length}" style="--d:${seconds}s;--o:-${delay}s" transform="translate(0 ${startY})">${glyphs}</g>`;
  });
  const motion = still
    ? ""
    : `.c{animation:fall var(--d) linear var(--o) infinite}
@keyframes fall{from{transform:translateY(-${H}px)}to{transform:translateY(${H}px)}}
@media (prefers-reduced-motion: reduce){.c{animation:none}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t"><title id="t">${HEADER_TITLE}</title>
<style>${motion}
.c text{font-family:${MONO};font-size:13px;text-anchor:middle}</style>
<rect width="${W}" height="${H}" rx="16" fill="${theme.bg}"/><g>${columns}</g>
<rect x="24" y="${H - 92}" width="440" height="72" rx="12" fill="${theme.bg}" opacity="0.88"/>
<text x="40" y="${H - 52}" font-family="${SANS}" font-size="30" font-weight="700" fill="${theme.fg}">Frank Duah</text>
<text x="40" y="${H - 30}" font-family="${SANS}" font-size="15" fill="${theme.muted}">I build LLM systems and test how far you can trust them.</text></svg>
`;
}

const MERGED = /(<!--merged-prs-->)\d+(<!--\/merged-prs-->)/;

export function fillMergedPrs(readme, count) {
  if (!MERGED.test(readme)) throw new Error("the README has lost its merged-prs markers");
  if (!Number.isInteger(count) || count < MIN_MERGED_PRS) return readme;
  return readme.replace(MERGED, `$1${count}$2`);
}
