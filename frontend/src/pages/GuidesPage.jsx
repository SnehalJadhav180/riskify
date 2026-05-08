import PageShell from '../components/PageShell';
import { Link } from 'react-router-dom';

const guides = [
  { icon: '🚀', title: 'Quickstart: Your first risk analysis in 5 minutes', desc: 'Sign up, seed sample data, click Score All, and explore your first dashboard with real risk scores.', link: '/docs' },
  { icon: '📂', title: 'CSV Upload Guide', desc: 'Format your customer data correctly, upload it, and watch AI scoring run automatically post-import.', link: '/docs' },
  { icon: '🔔', title: 'Setting up Automated Alerts', desc: 'Configure thresholds so high-risk customers are flagged the moment their score crosses your limit.', link: '/docs' },
  { icon: '🌍', title: 'Understanding Geographic Anomalies', desc: 'How the engine detects multi-country activity and why it matters for fraud prevention.', link: '/docs' },
  { icon: '🔗', title: 'Connecting via REST API', desc: 'Integrate Riskify directly into your backend with a few HTTP calls. Includes code examples.', link: '/api' },
  { icon: '📊', title: 'Reading the Dashboard', desc: 'A complete walkthrough of every chart, metric, and table in the Riskify dashboard.', link: '/docs' },
];

export default function GuidesPage() {
  return (
    <PageShell title="Guides" subtitle="Step-by-step tutorials for getting the most out of Riskify.">
      <div className="grid md:grid-cols-2 gap-6">
        {guides.map((g, i) => (
          <Link key={i} to={g.link} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md hover:border-[#635BFF]/30 transition-all group">
            <div className="text-3xl mb-3">{g.icon}</div>
            <h3 className="font-semibold text-[#0A2540] mb-2 group-hover:text-[#635BFF] transition-colors">{g.title}</h3>
            <p className="text-sm text-[#0A2540]/60 leading-relaxed">{g.desc}</p>
            <p className="text-xs text-[#635BFF] mt-3 font-medium">Read guide →</p>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}