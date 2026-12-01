import { useState } from 'react';
import { ArrowUpRight, Search, MessageSquare, CircleDot } from 'lucide-react';

const reviewLabels = { APPROVED: 'Approved', CHANGES_REQUESTED: 'Changes requested', COMMENTED: 'Commented', DISMISSED: 'Dismissed' };
const date = value => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value));

export default function ContributionActivity({ kind, records, author }) {
  const [query, setQuery] = useState('');
  const reviewing = kind === 'reviews';
  const title = reviewing ? 'Reviewed PRs' : 'Issues created';
  const Icon = reviewing ? MessageSquare : CircleDot;
  const visible = records.filter(record => `${record.title} ${record.repository} ${record.number}`.toLowerCase().includes(query.trim().toLowerCase()));
  const githubQuery = reviewing ? `is:pr reviewed-by:${author} -author:${author} -user:${author}` : `is:issue author:${author} -user:${author}`;
  return <section id={kind} className="oss-work oss-activity" aria-labelledby={`${kind}-title`}>
    <div className="oss-section-heading"><div><p className="oss-eyebrow">{reviewing ? 'COLLABORATION / CODE REVIEW' : 'REPORTS / IMPROVEMENTS'}</p><h2 id={`${kind}-title`}>{title} <span className="oss-activity-count">{records.length}</span></h2></div><a href={`https://github.com/search?type=issues&q=${encodeURIComponent(githubQuery)}`} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight size={16} /></a></div>
    <label className="oss-search"><Search size={18} /><span className="sr-only">Search {title.toLowerCase()}</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${title.toLowerCase()}`} /></label>
    <p className="oss-result-line" aria-live="polite">{visible.length} of {records.length} {reviewing ? 'reviewed PRs' : 'issues'}</p>
    <div className="oss-grid">{visible.map(record => <article key={record.id} className={`oss-pr oss-pr-${record.status}`}>
      <div className="oss-pr-date"><time dateTime={reviewing ? record.reviewedAt : record.createdAt}>{date(reviewing ? record.reviewedAt : record.createdAt)}</time><span>{reviewing ? 'Reviewed' : 'Created'}</span><a href={reviewing ? record.reviewUrl : record.url} target="_blank" rel="noreferrer">{reviewing ? 'My review' : `Issue #${record.number}`} <ArrowUpRight size={15} /></a></div>
      <div className="oss-pr-content"><div className="oss-pr-top"><span className="oss-badge"><Icon size={15} />{reviewing ? reviewLabels[record.reviewState] || 'Reviewed' : record.status === 'open' ? 'Open issue' : 'Closed issue'}</span>{reviewing && <span className="oss-kind">PR {record.status}</span>}</div>
        <a className="oss-repository" href={`https://github.com/${record.repository}`} target="_blank" rel="noreferrer">{record.repository} / #{record.number}</a>
        <h3><a href={record.url} target="_blank" rel="noreferrer">{record.title}<ArrowUpRight size={20} /></a></h3>
        {reviewing ? <p>PR by @{record.prAuthor}</p> : record.closedAt && <p>Closed <time dateTime={record.closedAt}>{date(record.closedAt)}</time>{record.stateReason === 'completed' ? ' / Completed' : record.stateReason === 'not_planned' ? ' / Not planned' : ''}</p>}
      </div>
    </article>)}</div>
    {!visible.length && <div className="oss-empty"><h3>{query ? 'No matching activity' : 'No verified activity yet'}</h3>{query && <button type="button" onClick={() => setQuery('')}>Clear search</button>}</div>}
    <p className="oss-footnote">{reviewing ? 'One entry per PR by another author, showing my latest submitted review. Review outcome and PR status are separate; dismissed reviews remain labeled.' : 'Issues I opened in upstream repositories, including both open and closed reports.'}</p>
  </section>;
}
