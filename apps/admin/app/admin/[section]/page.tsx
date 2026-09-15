import Link from 'next/link';

const copy: Record<string, [string, string, string[]]> = {
  cms: ['Content management', 'Create and organize practical resources for members.', ['Lessons', 'Resources', 'Announcements']],
  workshops: ['Workshops', 'Make learning social with events and facilitator tools.', ['Upcoming sessions', 'Facilitators', 'Attendance']],
  users: ['Users', 'Search members, review roles, and support account access.', ['All members', 'Ambassadors', 'Support queue']],
  donations: ['Donations', 'A transparent view of community giving.', ['This month', 'Campaigns', 'Payouts']],
  notifications: ['Notifications', 'Keep members informed with thoughtful updates.', ['Drafts', 'Scheduled', 'Sent']],
  moderation: ['Moderation', 'Review reports and help keep community welcoming.', ['Needs review', 'Resolved', 'Guidelines']],
  analytics: ['Analytics', 'See which experiences are helping members move forward.', ['Engagement', 'Learning', 'Outcomes']],
};
export default function AdminSection({ params }: { params: { section: string } }) {
  const { section } = params;
  const [title, description, items] = copy[section] ?? ['Admin workspace', 'This section is coming soon.', ['Overview']];
  return <main className="admin-shell"><nav className="nav"><Link className="brand" href="/admin">Finance Forward <span>/ Admin</span></Link><div className="navlinks"><Link href="/privacy">Privacy</Link></div></nav><div className="breadcrumbs"><Link href="/admin">Dashboard</Link> / {title}</div><section className="admin-hero compact"><div><span className="eyebrow">ADMIN WORKSPACE</span><h1>{title}</h1><p className="lede">{description}</p></div><button className="primary">＋ New {title.split(' ')[0]}</button></section><section className="section-grid">{items.map((item) => <div className="section-card static" key={item}><span className="section-icon">✦</span><span><strong>{item}</strong><span className="muted">Demo data is ready to explore.</span></span><b>›</b></div>)}</section><div className="notice"><strong>Supabase-ready seam</strong><span>This workspace uses local demo data until environment credentials are configured. Connect your project to load live records.</span></div></main>;
}
