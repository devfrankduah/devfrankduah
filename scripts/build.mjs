// Redraws the header from public data and fills the llm-exe count. Run by .github/workflows/header.yml
// with the workflow's own token, which sees only what anyone visiting the profile sees.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { THEMES, contributionGrid, drawRain, fillMergedPrs } from "./rain.mjs";

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is not set");

async function github(path, init = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: { authorization: `bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "devfrankduah-profile-header" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

const query = `query { user(login: "devfrankduah") { contributionsCollection { contributionCalendar { weeks { contributionDays { contributionCount weekday } } } } } }`;
const answer = await github("/graphql", { method: "POST", body: JSON.stringify({ query }) });
if (answer.errors) throw new Error(`the contributions query failed: ${answer.errors.map((e) => e.message).join("; ")}`);
const weeks = contributionGrid(answer.data.user.contributionsCollection.contributionCalendar);

mkdirSync("assets", { recursive: true });
for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(`assets/header-${name}.svg`, drawRain(weeks, theme));
  writeFileSync(`assets/header-still-${name}.svg`, drawRain(weeks, theme, { still: true }));
}
console.log(`header drawn from ${weeks.length} weeks`);

// A count that cannot be read leaves the README's number as it is.
try {
  const search = await github(`/search/issues?q=${encodeURIComponent("repo:llm-exe/llm-exe is:pr author:devfrankduah is:merged")}`);
  if (search.incomplete_results) throw new Error("the search came back incomplete");
  writeFileSync("README.md", fillMergedPrs(readFileSync("README.md", "utf8"), search.total_count));
  console.log(`llm-exe merged pull requests: ${search.total_count}`);
} catch (error) {
  console.log(`llm-exe count left as it was: ${error.message}`);
}
