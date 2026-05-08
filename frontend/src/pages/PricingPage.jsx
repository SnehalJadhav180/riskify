import PageShell from '../components/PageShell';
import { Link } from 'react-router-dom';

const plans = [
  {
    name: 'Starter',
    price: '$0',
    period: 'forever',
    color: '#635BFF',
    features: ['Up to 500 customers', '100 risk scores/month', 'CSV import', 'Basic dashboard', 'Email support'],
    cta: 'Get started free',
    href: '/signup',
    highlight: false,
  },
  {
    name: 'Growth',
    price: '$49',
    period: 'per month',
    color: '#0A2540',
    features: ['Up to 10,000 customers', 'Unlimited risk scores', 'AI explanations', 'Automated alerts', 'API access', 'Priority support'],
    cta: 'Start free trial',
    href: '/signup',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'contact us',
    color: '#FF7A00',
    features: ['Unlimited customers', 'Custom ML models', 'SLA guarantee', 'Dedicated account manager', 'On-prem option', 'SSO / SAML'],
    cta: 'Contact sales',
    href: '/contact',
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <PageShell title="Pricing" subtitle="Simple, transparent pricing. Start free, scale as you grow.">
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`rounded-2xl p-8 border transition-all ${
              p.highlight
                ? 'bg-[#0A2540] border-[#635BFF]/30 shadow-2xl shadow-[#635BFF]/10 scale-105'
                : 'bg-white border-gray-100 hover:shadow-md'
            }`}
          >
            {p.highlight && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#635BFF] text-white mb-4 inline-block">
                Most popular
              </span>
            )}
            <p className={`font-bold text-lg mb-1 ${p.highlight ? 'text-white' : 'text-[#0A2540]'}`}>{p.name}</p>
            <p className={`text-4xl font-bold mb-1 ${p.highlight ? 'text-white' : 'text-[#0A2540]'}`}>{p.price}</p>
            <p className={`text-sm mb-6 ${p.highlight ? 'text-white/40' : 'text-[#0A2540]/40'}`}>{p.period}</p>
            <ul className="space-y-3 mb-8">
              {p.features.map(f => (
                <li key={f} className={`flex items-center gap-2 text-sm ${p.highlight ? 'text-white/70' : 'text-[#0A2540]/70'}`}>
                  <span className="text-[#00D924]">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              to={p.href}
              className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                p.highlight
                  ? 'bg-[#635BFF] text-white hover:bg-[#5851E0]'
                  : 'border border-gray-200 text-[#0A2540] hover:bg-gray-50'
              }`}
            >
              {p.cta}
            </Link>
          </div>
        ))}
      </div>
    </PageShell>
  );
}