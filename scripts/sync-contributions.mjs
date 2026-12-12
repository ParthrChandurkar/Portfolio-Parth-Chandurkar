import { mkdir, readFile, writeFile } from 'node:fs/promises';

const author = 'ParthrChandurkar';
// Keep the introductory PR out of the curated portfolio, including future refreshes.
const excluded = new Set(['meshery/meshery#22413']);
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'parth-portfolio' };
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (token) headers.Authorization = `Bearer ${token}`;
async function github(path) {
  const response = await fetch(`https://api.github.com/${path}`, { headers });
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}`);
  return response.json();
}

async function search(query) {
  const found = [];
  for (let page = 1; ; page += 1) {
    const result = await github(`search/issues?q=${encodeURIComponent(`is:public ${query}`)}&per_page=100&page=${page}`);
    if (result.incomplete_results) throw new Error('GitHub returned incomplete search results; snapshot retained.');
    if (result.total_count > 1000) throw new Error('Search exceeds GitHub limit; narrow the query before refreshing.');
    found.push(...result.items);
    if (found.length >= result.total_count) return found;
    if (!result.items.length) throw new Error('Search ended early; snapshot retained.');
  }
}
// Search discovers contributions; individual PR records establish merge status.
const found = await search(`is:pr author:${author} org:meshery org:meshery-extensions org:layer5io org:layer5 org:open-telemetry org:blowhorn-ai`);
// GitHub search can lag behind PR creation. Recheck known and explicitly supplied PRs directly.
const previous = JSON.parse(await readFile(new URL('../src/data/contributions.json', import.meta.url), 'utf8'));
const paths = new Set(found.map(item => new URL(item.pull_request.url).pathname.slice(1)));
for (const pr of previous.records) paths.add(`repos/${pr.repository}/pulls/${pr.number}`);
for (const value of process.argv.slice(2)) {
  const url = new URL(value);
  const match = url.pathname.match(/^\/([^/]+)\/([^/]+)\/pull\/(\d+)\/?$/);
  if (url.protocol !== 'https:' || url.hostname !== 'github.com' || !match) throw new Error('Supply a GitHub PR URL: https://github.com/owner/repo/pull/number');
  paths.add(`repos/${match[1]}/${match[2]}/pulls/${match[3]}`);
}
const records = [];
for (const path of paths) {
  const pr = await github(path);
  if (pr.base.repo.private) throw new Error('Private repositories cannot be published in this portfolio.');
  if (pr.user.login.toLowerCase() !== author.toLowerCase()) throw new Error('Unexpected PR author');
  if (!pr.merged_at && pr.state !== 'open') continue;
  if (excluded.has(`${pr.base.repo.full_name}#${pr.number}`)) continue;
  records.push({
    id: pr.id, number: pr.number, title: pr.title, repository: pr.base.repo.full_name,
    url: pr.html_url, status: pr.merged_at ? 'merged' : 'open', draft: pr.draft,
    createdAt: pr.created_at, updatedAt: pr.updated_at, mergedAt: pr.merged_at,
    files: pr.changed_files,
  });
}
records.sort((a, b) => new Date(b.mergedAt || b.createdAt) - new Date(a.mergedAt || a.createdAt));
const reviews = [];
for (const item of await search(`is:pr reviewed-by:${author} -author:${author} -user:${author}`)) {
  const path = new URL(item.pull_request.url).pathname.slice(1);
  const pr = await github(path);
  const submitted = [];
  for (let page = 1; ; page += 1) {
    const batch = await github(`${path}/reviews?per_page=100&page=${page}`);
    submitted.push(...batch.filter(review => review.user?.login.toLowerCase() === author.toLowerCase() && review.submitted_at && review.state !== 'PENDING'));
    if (batch.length < 100) break;
  }
  submitted.sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at) || b.id - a.id);
  if (!submitted.length || pr.user.login.toLowerCase() === author.toLowerCase()) continue;
  const review = submitted[0];
  reviews.push({ id: pr.id, number: pr.number, title: pr.title, repository: pr.base.repo.full_name,
    url: pr.html_url, prAuthor: pr.user.login, status: pr.merged_at ? 'merged' : pr.state,
    reviewState: review.state, reviewedAt: review.submitted_at, reviewUrl: review.html_url });
}
reviews.sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt));
const issues = [];
for (const item of await search(`is:issue author:${author} -user:${author}`)) {
  const issue = await github(new URL(item.url).pathname.slice(1));
  if (issue.pull_request || issue.user.login.toLowerCase() !== author.toLowerCase()) throw new Error('Unexpected issue author or type');
  issues.push({ id: issue.id, number: issue.number, title: issue.title,
    repository: new URL(item.repository_url).pathname.slice('/repos/'.length), url: issue.html_url,
    status: issue.state, stateReason: issue.state_reason, createdAt: issue.created_at, closedAt: issue.closed_at });
}
issues.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
const directory = new URL('../src/data/', import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(new URL('contributions.json', directory), `${JSON.stringify({ author, verifiedAt: new Date().toISOString(), records, reviews, issues }, null, 2)}\n`);
console.log(`Verified ${records.length} authored PRs, ${reviews.length} reviewed PRs, and ${issues.length} issues for ${author}.`);
