import PageShell from '../components/PageShell';
import { Link } from 'react-router-dom';

const features = [
  { icon: '⚡', title: 'Real-time Risk Scoring', desc: 'Every customer gets a dynamic 0–100 risk score updated instantly as new transactions arrive. Scores factor velocity, geography, device fingerprinting, and account age.' },
  { icon: '🧠', title: 'Explainable AI', desc: 'Every risk score ships with a plain-English explanation of the top contributing factors — no black boxes, no guesswork.' },
  { icon: '📊', title: 'Interactive Dashboard', desc: 'Area charts, pie breakdowns, and segment bars update live as data flows in. Filter by risk level, segment, or date range.' },
  { icon: '🔔', title: 'Automated Alerts', desc: 'Rules engine auto-creates alerts when a score exceeds a threshold or jumps more than 15 points. One-click resolve from the dashboard.' },
  { icon: '🔒', title: 'Auto-Remediation', desc: 'Set rules to automatically flag, freeze, or escalate risky accounts without manual review.' },
  { icon: '📂', title: 'CSV Bulk Import', desc: 'Upload any customer CSV and instantly parse, preview, and import thousands of records. AI scoring runs automatically post-import.' },
  { icon: '🌍', title: 'Geographic Anomaly Detection', desc: 'Detects when a customer transacts from unusual countries or multiple geographies in a short window.' },
  { icon: '🎯', title: 'Customer Segmentation', desc: 'Automatically groups customers into Enterprise, Mid-Market, SMB, and Startup tiers with per-segment risk benchmarks.' },
  { icon: '✅', title: 'Compliance Ready', desc: 'SOC 2 Type II, GDPR, and ISO 27001 certified infrastructure. Full audit trail on every risk decision.' },
];

export default function FeaturesPage() {
  return (
    <PageShell title="Features" subtitle="Everything you need to detect, understand, and act on customer risk.">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all">
            <div className="text-3xl mb-4">{f.icon}</div>
            <h3 className="font-semibold text-[#0A2540] mb-2">{f.title}</h3>
            <p className="text-sm text-[#0A2540]/60 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 text-center">
        <Link to="/signup" className="px-8 py-4 rounded-full bg-[#635BFF] text-white font-semibold hover:bg-[#5851E0] transition-all">
          Start free trial →
        </Link>
      </div>
    </PageShell>
  );
}