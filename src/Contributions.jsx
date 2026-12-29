import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, GitMerge, GitPullRequest, Search, GitBranch, Check, Code2, BookOpen } from 'lucide-react';
import snapshot from './data/contributions.json';
import './contributions.css';
import ContributionActivity from './ContributionActivity.jsx';
import { groupContributions } from './contribution-groups.mjs';

const stories = {
  'blowhorn-ai/blowhorn-mcp#175': {
    title: 'Tracking the exact publish workflow', kind: 'Engineering', icon: Code2,
    summary: 'Made the release command wait for the workflow ID returned by GitHub so an unrelated successful run cannot advance a release. Added tests for delayed starts, failures, and timeouts.',
    tags: ['GitHub Actions', 'Releases'],
  },
  'meshery/schemas#1597': {
    title: 'Preserving metadata in legacy Meshery designs', kind: 'Engineering', icon: Code2,
    summary: 'Preserved design metadata during conversion and handled typed nil metadata as an empty object on export. Added validation for explicit null namespace flags while retaining string and boolean support.',
    tags: ['Go', 'Schemas', 'Compatibility'],
  },
  'blowhorn-ai/blowhorn-site#1430': {
    title: 'Preventing stale deployments from rolling back production', kind: 'Engineering', icon: Code2,
    summary: 'Updated the publisher to identify the last production commit even after a preview deployment, so rerunning an older workflow cannot overwrite a newer site.',
    tags: ['GitHub Pages', 'CI'],
  },
  'blowhorn-ai/blowhorn-site#1423': {
    title: 'Including API operations in Markdown exports', kind: 'Engineering', icon: Code2,
    summary: 'Built a Markdown renderer that shares operation data with the HTML reference. Copied API documentation now includes operations and their request and response schemas.',
    tags: ['Markdown', 'API reference'],
  },
  'blowhorn-ai/blowhorn-site#1422': {
    title: 'Keeping API schema columns readable', kind: 'Engineering', icon: Code2,
    summary: 'Restored column widths and enabled wrapping so long parameter names and types no longer overlap on desktop. Kept the mobile layout unchanged.',
    tags: ['CSS', 'API reference'],
  },
  'blowhorn-ai/blowhorn-site#1346': {
    title: 'Counting support cases instead of retries', kind: 'Engineering', icon: Code2,
    summary: 'Made case creation and quota updates atomic so retries of the same submission do not consume extra hourly quota. Added regression tests for concurrent requests.',
    tags: ['Rate limiting', 'Concurrency'],
  },
  'blowhorn-ai/blowhorn-site#1307': {
    title: 'Synchronizing cookie consent across tabs', kind: 'Engineering', icon: Code2,
    summary: 'Made consent changes apply across browser tabs. Withdrawing consent now stops analytics and clears stored attribution, including stale data on page load.',
    tags: ['Privacy', 'Browser storage'],
  },
  'blowhorn-ai/blowhorn-site#1298': {
    title: 'Accepting valid URL-encoded support messages', kind: 'Engineering', icon: Code2,
    summary: 'Adjusted the support form request limit to account for URL encoding and normalized line breaks before checking message length.',
    tags: ['Forms', 'Validation'],
  },
  'blowhorn-ai/tells#191': {
    title: 'Respecting opt-outs when browser storage is blocked', kind: 'Engineering', icon: Code2,
    summary: 'Kept the report collection preference in memory when localStorage is unavailable so subsequent inspections respect the opt-out. Added unit and browser tests.',
    tags: ['Privacy', 'Browser storage'],
  },
  'blowhorn-ai/blowhorn-site#1269': {
    title: 'Keeping production deploys separate from PR previews', kind: 'Engineering', icon: Code2,
    summary: 'Removed obsolete production files from GitHub Pages while preserving PR previews and site configuration. Added retries for concurrent deployments and regression tests.',
    tags: ['GitHub Actions', 'Deployment'],
  },
  'blowhorn-ai/blowhorn-site#1267': {
    title: 'Preventing duplicate support cases', kind: 'Engineering', icon: Code2,
    summary: 'Added unique submission IDs and a database constraint so retrying an interrupted request or submitting it concurrently cannot create a second case.',
    tags: ['Cloudflare D1', 'Forms', 'Retries'],
  },
  'blowhorn-ai/blowhorn-site#1245': {
    title: 'Restoring missing content in the full Markdown export', kind: 'Engineering', icon: Code2,
    summary: 'Reused rendered page Markdown in llms-full.txt so generated tables appear in the export instead of raw Hugo shortcodes.',
    tags: ['Hugo', 'Markdown'],
  },
  'blowhorn-ai/blowhorn-site#1231': {
    title: 'Loading platform videos only on playback', kind: 'Engineering', icon: Code2,
    summary: 'Deferred platform video downloads until visitors press play. Verified that the homepage makes no initial requests for those videos in the browser.',
    tags: ['Performance', 'Video'],
  },
  'blowhorn-ai/blowhorn-site#1228': {
    title: 'Restoring filtered integration navigation', kind: 'Engineering', icon: Code2,
    summary: 'Made category links clear the active action filter before scrolling to the target section. Preserved browser history navigation and modified clicks.',
    tags: ['Navigation', 'Filters'],
  },
  'blowhorn-ai/blowhorn-site#1226': {
    title: 'Making clipboard feedback consistent', kind: 'Engineering', icon: Code2,
    summary: 'Standardized success and failure feedback across four copy controls, from brand colors to Markdown, with screen-reader announcements and support for both themes.',
    tags: ['Clipboard', 'Accessibility'],
  },
  'layer5io/docs#1436': {
    title: 'Clarifying shared mail server settings', kind: 'Documentation', icon: BookOpen,
    summary: 'Updated two Layer5 guides to match the provider-neutral labels in the Organization Email tab and clarified when Layer5 sends mail.',
    tags: ['Documentation', 'Email'],
  },
  'blowhorn-ai/blowhorn-site#1212': {
    title: 'Explaining how Voices are counted', kind: 'Engineering', icon: Code2,
    summary: 'Added interactive publishing examples and diagrams to all five Voices pricing FAQs, with keyboard navigation and responsive layouts.',
    tags: ['Pricing', 'Accessibility'],
  },
  'blowhorn-ai/blowhorn-site#1163': {
    title: 'Keeping security.txt in production builds', kind: 'Engineering', icon: Code2,
    summary: 'Included the hidden .well-known directory in the production upload and added a check of the downloaded artifact before publishing to GitHub Pages.',
    tags: ['GitHub Actions', 'Deployment'],
  },
  'meshery/meshery#25703': {
    title: 'Correcting Meshery Operator readiness checks', kind: 'Engineering', icon: Code2,
    summary: 'Updated mesheryctl checks for the Operator and its dependencies. Added coverage for pending Operators and documented how to configure the manager command for custom image mirrors.',
    tags: ['Go', 'mesheryctl', 'Kubernetes'],
  },
  'blowhorn-ai/blowhorn-site#1136': {
    title: 'Helping readers recover from failed copies', kind: 'Engineering', icon: Code2,
    summary: 'Added a visible failure message when the browser rejects a clipboard write. Screen readers announce how to copy manually, and the button resets for another attempt.',
    tags: ['Clipboard', 'Accessibility'],
  },
  'blowhorn-ai/blowhorn-site#1059': {
    title: 'Fixing the Analytics documentation placeholder', kind: 'Documentation', icon: BookOpen,
    summary: 'Formatted the <name> placeholder as inline code so Hugo renders literal text instead of an HTML element. Site-wide HTML validation passed; the full local make check did not complete.',
    tags: ['Hugo', 'Documentation', 'HTML validation'],
  },
  'blowhorn-ai/blowhorn-site#1057': {
    title: 'Updating Claude Desktop connector setup', kind: 'Documentation', icon: BookOpen,
    summary: 'Updated the MCP guide with custom connector setup steps and a copyable hosted server URL. Verified the updated tab in Chrome and validated the page HTML.',
    tags: ['MCP', 'Claude Desktop', 'Documentation'],
  },
  'blowhorn-ai/blowhorn-site#1045': {
    title: 'Preventing unintended downloads from search', kind: 'Engineering', icon: Code2,
    summary: 'Excluded the download confirmation page from the Pagefind index while preserving the normal download flow. Verified that Windows search leads to the platform-selection page without automatically starting a download.',
    tags: ['Pagefind', 'Hugo', 'Search'],
  },
  'blowhorn-ai/blowhorn-site#1042': {
    title: 'Recovering missed website deployments', kind: 'Engineering', icon: Code2,
    summary: 'Made release retries check for an active or successful site run at the pinned commit and request a missing deployment without creating another version commit. Added recovery documentation and regression coverage.',
    tags: ['CI', 'GitHub Actions', 'Release automation'],
  },
  'blowhorn-ai/blowhorn-site#1022': {
    title: 'Preserving action tables in copied Markdown', kind: 'Engineering', icon: Code2,
    summary: 'Switched Copy as Markdown to Hugo-rendered Markdown so action tables and links are preserved, with an error and retry state when loading fails. Verified all 35 action rows; the full local check was limited by a WSL timeout.',
    tags: ['Hugo', 'Markdown', 'Clipboard'],
  },
  'blowhorn-ai/blowhorn-site#1021': {
    title: 'Showing Windows Preview installation requirements', kind: 'Engineering', icon: Code2,
    summary: 'Added 64-bit Windows 10 or 11 requirements and the Windows Preview installation guide when the installer is available. Clarified macOS labels and verified available and coming-soon states across screen sizes and themes.',
    tags: ['Hugo', 'Windows', 'Responsive UI'],
  },
  'meshery/meshery#25095': {
    title: 'Exporting Kubernetes connection diagnostics', kind: 'Engineering', icon: Code2,
    summary: 'Added mesheryctl connection view --diagnostics to export a JSON report for a Kubernetes connection, with an optional saved copy. Reports include recognized Operator, MeshSync, and Broker statuses and diagnostic next steps while omitting credentials, endpoints, identifiers, and raw errors. Added CLI documentation and regression coverage.',
    tags: ['Go', 'mesheryctl', 'Kubernetes', 'Diagnostics', 'CLI'],
  },
  'layer5io/layer5#8677': {
    title: 'Opening the Newcomers Guide at the right section', kind: 'Engineering', icon: Code2,
    summary: 'URL-encoded the apostrophe in the handbook anchor so the Newcomers Guide opens directly at the Newcomer\'s Path section. Verified navigation in light and dark modes with a preview-style base path; the Hugo production build passed.',
    tags: ['Hugo', 'Navigation', 'URL encoding', 'Community'],
  },
  'meshery/meshery-operator#989': {
    title: 'Refreshing MeshSync endpoints when the NATS Service changes', kind: 'Engineering', icon: Code2,
    summary: 'Added a watch on the NATS client Service so namespace-only Broker references refresh automatically without requiring a Broker custom resource. Envtest coverage verifies same-namespace and cross-namespace port changes update both BROKER_URL and publishing status, with Deployment readiness simulated.',
    tags: ['Go', 'Kubernetes', 'MeshSync', 'NATS', 'Controller tests'],
  },
  'meshery/meshery-operator#985': {
    title: 'Reporting broker readiness after rollout completion', kind: 'Engineering', icon: Code2,
    summary: 'Made Broker readiness wait for the observed StatefulSet generation and all desired replicas to be updated and ready on the same revision. Preserved endpoint availability during rollout and added controller regression coverage; a live kind rollout was not run locally.',
    tags: ['Go', 'Kubernetes', 'StatefulSet', 'Readiness', 'Controller tests'],
  },
  'meshery/meshery-operator#983': {
    title: 'Connecting multi-replica NATS brokers', kind: 'Engineering', icon: Code2,
    summary: 'Configured NATS routes between StatefulSet replicas through the headless Service while retaining the existing client Service and single-replica behavior. Added rendered-config tests and verified cross-worker messaging and scale-down in a three-node kind cluster.',
    tags: ['Go', 'NATS', 'Kubernetes', 'Clustering', 'kind'],
  },
  'layer5io/layer5#8628': {
    title: 'Preserving integration results with duplicate titles', kind: 'Engineering', icon: Code2,
    summary: 'Used each integration\'s unique slug as its search document ID so integrations sharing a display title remain separate results. Preserved title-based matching and verified duplicate-title results for Google Cloud Platform, AWS Elastic Kubernetes Service, and Fluentd Operator.',
    tags: ['Search', 'Gatsby', 'Integrations', 'Bug fix'],
  },
  'layer5io/layer5#8619': {
    title: 'Fixing conflicting community member filters', kind: 'Engineering', icon: Code2,
    summary: 'Made Active, Inactive, and All Members mutually exclusive while preserving badge and role filters. Kept Active as the initial selection and aligned dropdown chips with directory results. Merged to resolve issue #8613.',
    tags: ['React', 'State management', 'Community directory', 'Filters'],
  },
  'layer5io/docs#1395': {
    title: 'Keeping navbar search usable at intermediate widths', kind: 'Engineering', icon: Code2,
    summary: 'Moved the wider navbar padding to the 1200px breakpoint so the search input retains room at intermediate screen widths. Preserved mobile and large-desktop padding without JavaScript or structural changes.',
    tags: ['Responsive CSS', 'Hugo', 'Navigation', 'Search'],
  },
  'layer5io/layer5#8605': {
    title: 'Fixing partner carousel destinations', kind: 'Engineering', icon: Code2,
    summary: 'Added the missing CNCF partner anchor, linked HPE and TCS Labs to their published case studies, and kept partners without destinations as display-only logos. Merged to resolve issue #8590.',
    tags: ['Gatsby', 'React', 'Navigation', 'Partner carousel'],
  },
  'meshery/meshery-adapter-library#215': {
    title: 'Modernizing MeshModel generation and registration', kind: 'Engineering', icon: Code2,
    summary: 'Proposed MeshKit-based component generation and registration through the modern registry API, with legacy migration, multiple manifest sources, cancellation, retries, and registry integration tests. Final schema selection and actual Linkerd cluster deployment remain to be verified.',
    tags: ['Go', 'MeshKit', 'MeshModel', 'Registry API', 'Integration tests'],
  },
  'meshery-extensions/meshery-linkerd#670': {
    title: 'Bringing modern MeshModel workflows to Linkerd', kind: 'Engineering', icon: Code2,
    summary: 'Proposed adapter integration for modern component generation and registration, configurable manifest and Helm sources, component-file discovery, and release metadata error handling. Depends on Adapter Library PR #215; the temporary fork dependency must switch upstream before merging.',
    tags: ['Go', 'Linkerd', 'Helm', 'Component discovery'],
  },
  'open-telemetry/opentelemetry.io#12885': {
    title: 'Clarifying declarative SDK configuration references', kind: 'Documentation', icon: BookOpen,
    summary: 'Updated the English SDK configuration guide to replace the outdated kitchen-sink link with the v1.2.0 otel-sdk-config.yaml example and distinguish that example from the complete Configuration Types Reference. Also refreshed the link-check cache.',
    tags: ['OpenTelemetry', 'SDK configuration', 'Documentation'],
  },
  'meshery/meshery-operator#931': {
    title: 'Keeping the operator toolchain current', kind: 'Engineering', icon: Code2,
    summary: 'Updated the Go version in the module and Docker builder, with related linting and modernization changes for Meshery Operator.',
    tags: ['Go', 'Docker', 'CI tooling'],
  },
  'meshery/meshery-adapter-library#214': {
    title: 'Updating the adapter library build tools', kind: 'Engineering', icon: Code2,
    summary: 'Upgraded the Meshery Adapter Library to Go 1.27.1 and updated golangci-lint to v2.15.0 in CI for compatibility.',
    tags: ['Go', 'GitHub Actions', 'Linting'],
  },
  'layer5io/docs#1378': {
    title: 'Making the public event feed easier to integrate', kind: 'Documentation', icon: BookOpen,
    summary: 'Documented the public event-feed API, including pagination, filters, response fields, privacy, caching, rate limits, and the activity-sharing preference.',
    tags: ['API reference', 'Privacy', 'Hugo'],
  },
};
const date = value => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value));
const organizationNames = { meshery: 'Meshery', 'meshery-extensions': 'Meshery Extensions', layer5io: 'Layer5', layer5: 'Layer5', 'open-telemetry': 'OpenTelemetry', 'blowhorn-ai': 'Blowhorn' };
const groups = groupContributions(snapshot.records);

export default function Contributions({ page = 'authored' }) {
  const authored = page === 'authored' || page === 'other';
  const records = groups[page] || [];
  const organizations = [...new Set(records.map(pr => pr.repository.split('/')[0]))].sort();
  const allPrsUrl = 'https://github.com/pulls?q=' + encodeURIComponent(`is:pr author:${snapshot.author} ${page === 'other' ? '-org:meshery -org:meshery-extensions -org:layer5io -org:layer5 -org:blowhorn-ai' : 'org:meshery org:meshery-extensions org:layer5io org:layer5 org:blowhorn-ai'}`);
  const pageTitle = page === 'authored' ? 'Layer5 ecosystem PRs.' : page === 'other' ? 'Other project PRs.' : page === 'reviews' ? 'Reviewed PRs.' : 'Issues created.';
  const [status, setStatus] = useState('all');
  const [organization, setOrganization] = useState('all');
  const [query, setQuery] = useState('');
  useEffect(() => {
    document.title = `${pageTitle} | Parth Chandurkar`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${pageTitle} Verified open-source activity by Parth Chandurkar.`);
  }, [pageTitle]);
  const counts = {
    all: records.length,
    merged: records.filter(pr => pr.status === 'merged').length,
    open: records.filter(pr => pr.status === 'open').length,
  };
  const repositories = new Set(records.map(pr => pr.repository)).size;
  const visible = records.filter(pr => {
    const story = stories[`${pr.repository}#${pr.number}`];
    return (status === 'all' || pr.status === status)
      && (organization === 'all' || pr.repository.startsWith(`${organization}/`))
      && `${pr.title} ${pr.repository} ${pr.number} ${story?.title || ''} ${story?.summary || ''} ${story?.tags.join(' ') || ''}`.toLowerCase().includes(query.trim().toLowerCase());
  });
  const reset = () => { setStatus('all'); setOrganization('all'); setQuery(''); };
  return (
    <div className="oss-page">
      <a className="oss-skip" href={authored ? '#contribution-list' : `#${page}`}>Skip to contributions</a>
      <header className="oss-header">
        <a href="/" className="brand oss-brand"><img className="brand-mark" src="/parth-mark.svg" alt="" width="38" height="38" /><span>Parth Chandurkar <span className="oss-brand-context">/ Open Source</span></span></a>
        <a href="/" className="oss-back"><ArrowLeft size={16} /> Portfolio</a>
      </header>
      <main className="oss-main">
        <nav className="oss-activity-nav" aria-label="Contribution pages">{[['authored', '/opensource', 'Layer5 ecosystem', groups.authored.length], ['other', '/opensource/other', 'Other projects', groups.other.length], ['reviews', '/opensource/reviews', 'Reviewed PRs', snapshot.reviews.length], ['issues', '/opensource/issues', 'Issues created', snapshot.issues.length]].map(([id, href, label, count]) => <a key={id} href={href} aria-current={page === id ? 'page' : undefined}>{label} <span>{count}</span></a>)}</nav>
        <section className={`oss-intro ${authored ? '' : 'oss-intro-compact'}`} aria-labelledby="oss-title">
          <p className="oss-eyebrow"><GitBranch size={16} /> BUILDING IN THE OPEN</p>
          <h1 id="oss-title">{authored ? <>{page === 'other' ? 'Other projects' : 'Layer5 ecosystem'}<br /><span>contributions.</span></> : pageTitle}</h1>
          <p className="oss-lead">Parth Rajesh Chandurkar</p>
          <p className="oss-description">{page === 'authored' ? 'Engineering updates and documentation across Meshery, Layer5, and Blowhorn.' : page === 'other' ? 'Contributions to OpenTelemetry and projects beyond the Layer5 ecosystem.' : page === 'reviews' ? 'Code reviews and feedback on contributions by fellow open-source developers.' : 'Upstream reports and improvements I have raised with open-source maintainers.'}</p>
          {!authored && <p className="oss-footnote">Verified {date(snapshot.verifiedAt)}</p>}
          {page === 'authored' && <div className="oss-community-links">
            <a href="https://github.com/meshery" target="_blank" rel="noreferrer"><img src="/opensource-meshery.png" alt="" width="36" height="36" /> Meshery <ArrowUpRight size={16} /></a>
            <a href="https://github.com/layer5io" target="_blank" rel="noreferrer"><img src="/opensource-layer5.png" alt="" width="36" height="36" /> Layer5 <ArrowUpRight size={16} /></a>
            <a href="https://github.com/blowhorn-ai" target="_blank" rel="noreferrer"><img src="/opensource-blowhorn.png" alt="" width="36" height="36" /> Blowhorn <ArrowUpRight size={16} /></a>
          </div>}
        </section>
        {authored && <><dl className="oss-metrics">
          <div><dt><GitPullRequest size={18} /> Pull requests</dt><dd>{counts.all.toString().padStart(2, '0')}</dd></div>
          <div className="oss-merged"><dt><GitMerge size={18} /> Merged</dt><dd>{counts.merged.toString().padStart(2, '0')}</dd></div>
          <div className="oss-open"><dt><GitPullRequest size={18} /> Open</dt><dd>{counts.open.toString().padStart(2, '0')}</dd></div>
          <div><dt><Code2 size={18} /> Repositories</dt><dd>{repositories.toString().padStart(2, '0')}</dd></div>
        </dl>
        <section id="contribution-list" className="oss-work" aria-labelledby="oss-work-title">
          <div className="oss-section-heading"><div><p className="oss-eyebrow">THE CONTRIBUTION LOG</p><h2 id="oss-work-title">Small changes. Shared progress.</h2></div><a href={allPrsUrl} target="_blank" rel="noreferrer">All activity on GitHub <ArrowUpRight size={16} /></a></div>
          <div className="oss-toolbar">
            <div className="oss-status-filters" role="group" aria-label="Pull request status">
              {['all', 'merged', 'open'].map(value => <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}>{value === 'all' ? 'All' : value === 'merged' ? 'Merged' : 'Open'} <span>{counts[value]}</span></button>)}
            </div>
            <label className="oss-search"><Search size={18} /><span className="sr-only">Search contributions</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search contributions" /></label>
            <label className="oss-org"><span className="sr-only">Organization</span><select aria-label="Organization" value={organization} onChange={event => setOrganization(event.target.value)}><option value="all">All organizations</option>{organizations.map(org => <option key={org} value={org}>{organizationNames[org] || org}</option>)}</select></label>
          </div>
          <div className="oss-result-line"><span aria-live="polite">{visible.length} contribution{visible.length === 1 ? '' : 's'}</span><span><Check size={14} /> Verified {date(snapshot.verifiedAt)}</span></div>
          <div className="oss-grid">
            {visible.map(pr => {
              const story = stories[`${pr.repository}#${pr.number}`] || { title: pr.title, summary: pr.title, kind: 'Contribution', tags: [] };
              const Icon = story.icon || GitPullRequest;
              const StatusIcon = pr.status === 'merged' ? GitMerge : GitPullRequest;
              return <article className={`oss-pr oss-pr-${pr.status}`} key={pr.id}>
                <div className="oss-pr-date"><time dateTime={pr.mergedAt || pr.createdAt}>{date(pr.mergedAt || pr.createdAt)}</time><span>{pr.mergedAt ? 'Merged' : 'Opened'}</span><a href={pr.url} target="_blank" rel="noreferrer">PR #{pr.number} <ArrowUpRight size={15} /></a></div>
                <div className="oss-pr-content">
                <div className="oss-pr-top"><span className={`oss-badge oss-${pr.status}`}><StatusIcon size={15} />{pr.draft ? 'Draft' : pr.status === 'merged' ? 'Merged' : 'Open'}</span><span className="oss-kind"><Icon size={15} /> {story.kind}</span></div>
                <a className="oss-repository" href={`https://github.com/${pr.repository}`} target="_blank" rel="noreferrer">{pr.repository}</a>
                <h3><a href={pr.url} target="_blank" rel="noreferrer">{story.title}<ArrowUpRight size={20} /></a></h3>
                <p>{story.summary}</p>
                <ul className="oss-tags" aria-label="Contribution topics">{story.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                </div>
              </article>;
            })}
          </div>
          {!visible.length && <div className="oss-empty"><Search size={28} /><h3>No matching contributions</h3><button type="button" onClick={reset}>Reset filters</button></div>}
          <p className="oss-footnote">Selected merged and open pull requests authored by @{snapshot.author}, newest first. Statuses reflect the verification date above; GitHub has the latest review activity. Introduction and closed, unmerged PRs are excluded.</p>
        </section>
        </>}
        {!authored && <ContributionActivity kind={page} records={snapshot[page]} author={snapshot.author} />}
        <section className="oss-closing"><GitBranch size={30} /><div><h2>Learning by contributing.</h2><p>From maintaining build tooling to documenting APIs, every contribution is a chance to understand how shared systems work.</p></div><a href="https://github.com/ParthrChandurkar" target="_blank" rel="noreferrer">Follow my work <ArrowUpRight size={17} /></a></section>
      </main>
      <footer className="oss-footer"><span>Parth Rajesh Chandurkar</span><a href="/#contact">Get in touch <ArrowUpRight size={15} /></a></footer>
    </div>
  );
}
