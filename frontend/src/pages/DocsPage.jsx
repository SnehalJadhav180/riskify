import PageShell from '../components/PageShell';

const sections = [
  {
    title: 'Getting Started',
    items: [
      { q: 'Create your account', a: 'Go to /signup, enter your name, email, and password. You will be redirected to the dashboard immediately.' },
      { q: 'Seed sample data', a: 'On the dashboard, click "+ Seed Sample Data". This imports 8 sample customers and runs AI scoring on all of them.' },
      { q: 'Upload your own data', a: 'Click "Upload CSV". Your CSV must have columns: name, email, segment, country, account_age_days. Upload and click Import.' },
      { q: 'Run risk scoring', a: 'Click "⚡ Score All" to run the AI risk engine on every customer in your account.' },
    ],
  },
  {
    title: 'CSV Format',
    items: [
      { q: 'Required columns', a: 'name (string), email (string), segment (Enterprise | Mid-Market | SMB | Startup), country (ISO 2-letter), account_age_days (integer).' },
      { q: 'Optional columns', a: 'Any extra columns are ignored. Header row is required. Values are comma-separated.' },
      { q: 'Example row', a: 'Acme Corp,billing@acme.com,Enterprise,US,720' },
    ],
  },
  {
    title: 'Risk Scoring',
    items: [
      { q: 'How is the score calculated?', a: 'The engine evaluates: transaction velocity (last 24h), large transaction count, multi-country activity, new/multiple device fingerprints, account age, and failed transaction rate. Each factor adds weighted points to a 0–100 scale.' },
      { q: 'What do the levels mean?', a: 'Low = 0–39. Medium = 40–74. High = 75–100.' },
      { q: 'What triggers an alert?', a: 'An alert is auto-created when a customer scores High, or when their score increases by more than 15 points between scoring runs.' },
    ],
  },
  {
    title: 'Dashboard',
    items: [
      { q: 'Overview tab', a: 'Shows risk trend (8-month area chart), risk distribution pie chart, and recent alerts.' },
      { q: 'Alerts tab', a: 'Shows all active alerts. Hover any row and click Resolve to dismiss.' },
      { q: 'Segments tab', a: 'Bar chart and breakdown of average risk per customer segment.' },
      { q: 'Upload tab', a: 'Full CSV upload with preview table, AI analysis, and anomaly report.' },
    ],
  },
];

export default function DocsPage() {
  return (
    <PageShell title="Documentation" subtitle="Everything you need to get up and running with Riskify.">
      <div className="space-y-10">
        {sections.map(s => (
          <div key={s.title}>
            <h2 className="text-xl font-bold text-[#0A2540] mb-4">{s.title}</h2>
            <div className="space-y-4">
              {s.items.map(item => (
                <div key={item.q} className="bg-white rounded-xl p-5 border border-gray-100">
                  <p className="font-semibold text-[#0A2540] mb-1 text-sm">{item.q}</p>
                  <p className="text-sm text-[#0A2540]/60 leading-relaxed font-mono bg-[#F6F9FC] rounded-lg p-3 mt-2">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  );
}