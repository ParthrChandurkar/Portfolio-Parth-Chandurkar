import { ArrowUpRight, GitPullRequest } from 'lucide-react';
import snapshot from './data/contributions.json';

export default function CurrentContributions() {
  const open = snapshot.records.filter(pr => pr.status === 'open');
  if (!open.length) return null;
  return <section className="section current-contributions" aria-labelledby="current-pr-title">
    <div className="section-heading"><span className="section-kicker">OPEN SOURCE / IN PROGRESS</span><h2 id="current-pr-title">On my pull-request desk.</h2></div>
    <div className="current-pr-list">{open.slice(0, 3).map(pr => <a key={pr.id} href={pr.url} target="_blank" rel="noreferrer">
      <GitPullRequest size={20} /><div><span>{pr.repository} / #{pr.number}</span><h3>{pr.title}</h3></div><span className="current-pr-status">{pr.draft ? 'Draft' : 'Open'}</span><ArrowUpRight size={18} />
    </a>)}</div>
    <div className="current-pr-footer"><span>GitHub snapshot: {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(snapshot.verifiedAt))}</span><a href="/opensource">All contributions <ArrowUpRight size={16} /></a></div>
  </section>;
}
