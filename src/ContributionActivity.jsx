import { useState } from 'react';
import { ArrowUpRight, Search, CircleDot } from 'lucide-react';

const date = value => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value));

export default function ContributionActivity({ records, author }) {
  const [query, setQuery] = useState('');
  const title = 'Issues created';
  const visible = records.filter(record => `${record.title} ${record.repository} ${record.number}`.toLowerCase().includes(query.trim().toLowerCase()));
  const githubQuery = `is:issue author:${author} -user:${author}`;
  return <section id="issues" className="oss-work oss-activity" aria-labelledby="issues-title">
    <div className="oss-section-heading"><div><p className="oss-eyebrow">REPORTS / IMPROVEMENTS</p><h2 id="issues-title">{title} <span className="oss-activity-count">{records.length}</span></h2></div><a href={`https://github.com/search?type=issues&q=${encodeURIComponent(githubQuery)}`} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight size={16} /></a></div>
    <label className="oss-search"><Search size={18} /><span className="sr-only">Search {title.toLowerCase()}</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${title.toLowerCase()}`} /></label>
    <p className="oss-result-line" aria-live="polite">{visible.length} of {records.length} issues</p>
    <div className="oss-grid">{visible.map(record => <article key={record.id} className={`oss-pr oss-pr-${record.status}`}>
      <div className="oss-pr-date"><time dateTime={record.createdAt}>{date(record.createdAt)}</time><span>Created</span><a href={record.url} target="_blank" rel="noreferrer">Issue #{record.number} <ArrowUpRight size={15} /></a></div>
      <div className="oss-pr-content"><div className="oss-pr-top"><span className="oss-badge"><CircleDot size={15} />{record.status === 'open' ? 'Open issue' : 'Closed issue'}</span></div>
        <a className="oss-repository" href={`https://github.com/${record.repository}`} target="_blank" rel="noreferrer">{record.repository} / #{record.number}</a>
        <h3><a href={record.url} target="_blank" rel="noreferrer">{record.title}<ArrowUpRight size={20} /></a></h3>
        {record.closedAt && <p>Closed <time dateTime={record.closedAt}>{date(record.closedAt)}</time>{record.stateReason === 'completed' ? ' / Completed' : record.stateReason === 'not_planned' ? ' / Not planned' : ''}</p>}
      </div>
    </article>)}</div>
    {!visible.length && <div className="oss-empty"><h3>{query ? 'No matching activity' : 'No verified activity yet'}</h3>{query && <button type="button" onClick={() => setQuery('')}>Clear search</button>}</div>}
    <p className="oss-footnote">Issues I opened in upstream repositories, including both open and closed reports.</p>
  </section>;
}
