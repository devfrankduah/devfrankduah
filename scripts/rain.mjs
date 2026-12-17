// The profile header: a rain of commit hashes falling into my GitHub contribution graph. Each week of
// the last year is one column of the graph with its own column of rain above it; a busier week rains
// harder and faster, and each drop lights its week as it lands, so the picture explains itself to
// anyone who knows GitHub's green squares. Pure functions only, so the tests run without the network.

export const THEMES = {
  dark: { bg: "#0E0E10", fg: "#F5F2EC", muted: "#8A8A8C", accent: "#E8FF34" },
  light: { bg: "#F2EFE9", fg: "#1A1A1D", muted: "#66625C", accent: "#1A6B3C" },
};

// The count the site has already verified; a lower answer from the search is a broken answer.
export const MIN_MERGED_PRS = 66;

export const HEADER_TITLE =
  "Frank Duah. I build LLM systems and test how far you can trust them. Behind it, a rain of commit hashes falls into my GitHub contribution graph: one column per week of the last year, busier weeks raining harder, each drop lighting its week as it lands.";

const W = 1000;
const H = 300;
const CELL = 13;
const PITCH = 16;
const GRID_TOP = H - 24 - 7 * PITCH + (PITCH - CELL);
const RAIN_FLOOR = GRID_TOP - 6;
const STEP = 13;
// A commit is named by its hash, so the rain is hex.
const GLYPHS = "0123456789abcdef".split("");
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const round1 = (n) => Math.round(n * 10) / 10;
// An SVG loaded as an image is parsed as strict XML, where a bare < breaks the whole file.
const escapeXml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The calendar as GitHub draws it: one array per week, seven days each, Sunday first, null for a
// day outside the year (the first and last weeks are usually partial).
export function contributionGrid(calendar) {
  const weeks = (calendar?.weeks ?? []).map((week) => {
    const days = Array(7).fill(null);
    for (const day of week.contributionDays) days[day.weekday] = day.contributionCount;
    return days;
  });
  if (weeks.length < 50) throw new Error(`the calendar held ${weeks.length} weeks, not a year`);
  return weeks.slice(-53);
}

// GitHub's own shading: four levels, split at the quartiles of the days that had any contributions.
export function levels(grid) {
  const busy = grid.flat().filter((n) => n > 0).sort((a, b) => a - b);
  const cut = (q) => busy[Math.min(busy.length - 1, Math.floor(q * busy.length))] ?? 0;
  const [q1, q2, q3] = [cut(0.25), cut(0.5), cut(0.75)];
  return (n) => (n === null ? null : n <= 0 ? 0 : n <= q1 ? 1 : n <= q2 ? 2 : n <= q3 ? 3 : 4);
}

const LEVEL_OPACITY = [0.08, 0.32, 0.52, 0.76, 1];

export function drawRain(grid, theme, { still = false } = {}) {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const weekly = grid.map((days) => days.reduce((sum, n) => sum + (n ?? 0), 0));
  const total = weekly.reduce((sum, n) => sum + n, 0);
  const busiest = Math.max(1, ...weekly);
  const level = levels(grid);
  const left = round1((W - grid.length * PITCH + (PITCH - CELL)) / 2);

  let cells = "";
  let rain = "";
  let splashes = "";
  grid.forEach((days, index) => {
    const x = round1(left + index * PITCH);
    let column = "";
    days.forEach((count, weekday) => {
      const l = level(count);
      if (l === null) return;
      const fill = l === 0 ? theme.fg : theme.accent;
      column += `<rect x="${x}" y="${GRID_TOP + weekday * PITCH}" width="${CELL}" height="${CELL}" rx="2.5" fill="${fill}" opacity="${LEVEL_OPACITY[l]}"/>`;
    });
    cells += `<g class="w" style="--i:${index}">${column}</g>`;

    // A dry week has no rain.
    if (weekly[index] === 0) return;
    const share = Math.sqrt(weekly[index] / busiest);
    const length = Math.max(2, Math.round(2 + 8 * share));
    const seconds = round1(6.5 - 4.5 * share);
    const delay = round1(random() * seconds);
    const cx = round1(x + CELL / 2);
    let glyphs = "";
    for (let k = 0; k < length; k += 1) {
      const head = k === length - 1;
      const glyph = escapeXml(GLYPHS[Math.floor(random() * GLYPHS.length)]);
      glyphs += `<text x="${cx}" y="${k * STEP}" fill="${head ? theme.accent : theme.fg}" opacity="${head ? 1 : round1(0.1 + 0.5 * (k / length))}">${glyph}</text>`;
    }
    const from = -length * STEP;
    const to = RAIN_FLOOR - (length - 1) * STEP;
    const resting = round1(from + random() * (to - from));
    rain += `<g class="c" data-glyphs="${length}" style="--d:${seconds}s;--o:-${delay}s;--a:${from}px;--b:${to}px" transform="translate(0 ${resting})">${glyphs}</g>`;
    if (!still) {
      splashes += `<rect class="s" x="${x - 1}" y="${GRID_TOP - 1}" width="${CELL + 2}" height="${7 * PITCH - (PITCH - CELL) + 2}" rx="3.5" fill="${theme.accent}" opacity="0" style="--d:${seconds}s;--o:-${delay}s"/>`;
    }
  });

  const motion = still
    ? ""
    : `.c{animation:fall var(--d) linear var(--o) infinite}
@keyframes fall{from{transform:translateY(var(--a))}to{transform:translateY(var(--b))}}
.s{animation:land var(--d) linear var(--o) infinite}
@keyframes land{0%,94%{opacity:0}97%{opacity:.3}100%{opacity:0}}
.w{animation:rise .6s ease-out both;animation-delay:calc(var(--i) * 24ms)}
@keyframes rise{from{opacity:0}}
@media (prefers-reduced-motion: reduce){.c,.s,.w{animation:none}}`;
  const swatches = LEVEL_OPACITY.map(
    (o, i) => `<rect x="${W - 130 + i * 14}" y="58" width="11" height="11" rx="2" fill="${i === 0 ? theme.fg : theme.accent}" opacity="${o}"/>`,
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t"><title id="t">${HEADER_TITLE}</title>
<style>${motion}
.c text{font-family:${MONO};font-size:12px;text-anchor:middle}</style>
<defs><clipPath id="sky"><rect width="${W}" height="${RAIN_FLOOR + 2}" rx="16"/></clipPath><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.bg}"/><stop offset="1" stop-color="${theme.bg}" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="16" fill="${theme.bg}"/>
<g clip-path="url(#sky)">${rain}</g>
<rect width="${W}" height="56" rx="16" fill="url(#fade)"/>
${cells}${splashes}
<rect x="24" y="22" width="440" height="72" rx="12" fill="${theme.bg}" opacity="0.88"/>
<text x="40" y="62" font-family="${SANS}" font-size="30" font-weight="700" fill="${theme.fg}">Frank Duah</text>
<text x="40" y="84" font-family="${SANS}" font-size="15" fill="${theme.muted}">I build LLM systems and test how far you can trust them.</text>
<rect x="${W - 300}" y="22" width="276" height="56" rx="12" fill="${theme.bg}" opacity="0.88"/>
<text x="${W - 40}" y="46" font-family="${MONO}" font-size="13" fill="${theme.fg}" text-anchor="end">${total.toLocaleString("en-US")} contributions in the last year</text>
<text x="${W - 140}" y="67" font-family="${MONO}" font-size="11" fill="${theme.muted}" text-anchor="end">Less</text>${swatches}<text x="${W - 57}" y="67" font-family="${MONO}" font-size="11" fill="${theme.muted}">More</text></svg>
`;
}

const MERGED = /(<!--merged-prs-->)\d+(<!--\/merged-prs-->)/;

export function fillMergedPrs(readme, count) {
  if (!MERGED.test(readme)) throw new Error("the README has lost its merged-prs markers");
  if (!Number.isInteger(count) || count < MIN_MERGED_PRS) return readme;
  return readme.replace(MERGED, `$1${count}$2`);
}
