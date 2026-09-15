import Link from 'next/link';

const metrics = [
  ['Active members', '2,418', '+12.4% this month'],
  ['Workshop attendance', '86%', '+8% vs. last month'],
  ['Member donations', '$48,290', '92% of monthly goal'],
  ['Open moderation', '14', '3 need attention today'],
];
const sections = [
  ['CMS', 'Publish lessons, resources, and announcements.', 'cms', '✦'],
  ['Workshops', 'Schedule sessions and track attendance.', 'workshops', '◎'],
  ['Users', 'Search members and manage roles.', 'users', '♙'],
  ['Donations', 'Review giving and campaign progress.', 'donations', '＋'],
  ['Notifications', 'Send helpful, timely member updates.', 'notifications', '◌'],
  ['Moderation', 'Keep community conversations safe.', 'moderation', '✓'],
  ['Analytics', 'Understand what is helping members.', 'analytics', '↗'],
];
export default function AdminPage() {
  return <main className="admin-shell"><nav className="nav"><Link className="brand" href="/">Finance Forward <span>/ Admin</span></Link><div className="navlinks"><span className="status"><i /> Demo workspace</span><Link href="/privacy">Privacy</Link></div></nav>
    <section className="admin-hero"><div><span className="eyebrow">TUESDAY, SEPTEMBER 15, 2026</span><h1>Good morning, team.</h1><p className="lede">Here’s what’s happening across Finance Forward.</p></div><button className="primary">＋ Create update</button></section>
    <section className="metric-grid">{metrics.map(([label, value, hint]) => <div className="metric-card" key={label}><span className="muted">{label}</span><strong>{value}</strong><span className="positive">{hint}</span></div>)}</section>
    <section className="section-heading"><div><h2>Operations</h2><p className="muted">Everything you need to support members.</p></div></section>
    <section className="section-grid">{sections.map(([title, description, slug, icon]) => <Link className="section-card" href={`/admin/${slug}`} key={slug}><span className="section-icon">{icon}</span><span><strong>{title}</strong><span className="muted">{description}</span></span><b>›</b></Link>)}</section>
    <section className="activity"><h2>Recent activity</h2><div className="activity-row"><span className="activity-dot teal" /><span><strong>New workshop published</strong><small>Budgeting basics · 18 minutes ago</small></span><span className="muted">View</span></div><div className="activity-row"><span className="activity-dot amber" /><span><strong>14 posts awaiting moderation</strong><small>Community · Today</small></span><span className="muted">Review</span></div></section>
  </main>;
}
