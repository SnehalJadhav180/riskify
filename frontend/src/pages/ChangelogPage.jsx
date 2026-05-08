import PageShell from '../components/PageShell';

const entries = [
  {
    date: 'May 2025',
    version: 'v1.3.0',
    tag: 'New',
    tagColor: '#00D924',
    items: [
      'CSV upload with client-side preview and bulk import',
      'AI-powered risk summary after every upload',
      'Anomaly detection: statistical outlier flagging (2.5σ)',
      'Footer pages: Features, Pricing, Integrations, Docs, About, Contact',
    ],
  },
  {
    date: 'April 2025',
    version: 'v1.2.0',
    tag: 'Improved',
    tagColor: '#FF7A00',
    items: [
      'Dashboard Charts now receive live data from PostgreSQL',
      'Score All button re-scores every customer in one click',
      'Alert resolve button with real-time query invalidation',
      'Loading skeletons for all async chart components',
    ],
  },
  {
    date: 'March 2025',
    version: 'v1.1.0',
    tag: 'New',
    tagColor: '#00D924',
    items: [
      'JWT authentication with 7-day token expiry',
      'Zustand auth store with localStorage persistence',
      'Protected routes and redirect-to-login on 401',
      'Signup and Login pages with error handling',
    ],
  },
  {
    date: 'February 2025',
    version: 'v1.0.0',
    tag: 'Launch',
    tagColor: '#635BFF',
    items: [
      'Initial release of Riskify',
      'Rule-based risk scoring engine (velocity, geography, device, account age)',
      'PostgreSQL schema: users, customers, transactions, risk_scores, alerts',
      'REST API: 12 endpoints covering auth, customers, risk, alerts, dashboard',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <PageShell title="Changelog" subtitle="What's new in Riskify.">
      <div className="space-y-8">
        {entries.map((e) => (
          <div key={e.version} className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-xs font-semibold px-3 py-1 rounded-full"
                style={{ background: `${e.tagColor}18`, color: e.tagColor }}
              >
                {e.tag}
              </span>
              <span className="font-bold text-[#0A2540]">{e.version}</span>
              <span className="text-sm text-[#0A2540]/40 ml-auto">{e.date}</span>
            </div>
            <ul className="space-y-2">
              {e.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#0A2540]/70">
                  <span className="text-[#635BFF] mt-0.5">→</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </PageShell>
  );
}