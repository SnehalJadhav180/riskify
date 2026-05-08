import PageShell from '../components/PageShell';

const integrations = [
  { name: 'Stripe', category: 'Payments', icon: '💳', desc: 'Sync payment data and transaction history in real time.' },
  { name: 'Salesforce', category: 'CRM', icon: '☁️', desc: 'Pull customer records and enrich with risk scores.' },
  { name: 'HubSpot', category: 'CRM', icon: '🔶', desc: 'Tag high-risk contacts and trigger workflows automatically.' },
  { name: 'Segment', category: 'Analytics', icon: '⚡', desc: 'Stream behavioral events directly into the risk engine.' },
  { name: 'AWS S3', category: 'Storage', icon: '🪣', desc: 'Ingest bulk CSV files from S3 buckets on a schedule.' },
  { name: 'Webhook', category: 'Custom', icon: '🔗', desc: 'POST risk score results to any endpoint in real time.' },
  { name: 'REST API', category: 'Developer', icon: '🛠️', desc: 'Full programmatic access to every feature. See API docs.' },
  { name: 'Slack', category: 'Notifications', icon: '💬', desc: 'Receive high-risk alerts directly in your Slack workspace.' },
];

export default function IntegrationsPage() {
  return (
    <PageShell title="Integrations" subtitle="Connect Riskify to your existing stack in minutes.">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {integrations.map((i) => (
          <div key={i.name} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all text-center">
            <div className="text-4xl mb-3">{i.icon}</div>
            <p className="font-semibold text-[#0A2540]">{i.name}</p>
            <span className="text-xs text-[#635BFF] bg-[#635BFF]/10 px-2 py-0.5 rounded-full">{i.category}</span>
            <p className="text-xs text-[#0A2540]/50 mt-3 leading-relaxed">{i.desc}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-[#0A2540]/40 text-sm mt-10">
        Don't see your integration?{' '}
        <a href="/contact" className="text-[#635BFF] hover:underline">Contact us</a>
        {' '}and we'll build it.
      </p>
    </PageShell>
  );
}