import PageShell from '../components/PageShell';

const posts = [
  {
    date: 'May 12, 2025',
    tag: 'Product',
    tagColor: '#635BFF',
    title: 'How Riskify uses statistical anomaly detection to catch fraud before it happens',
    excerpt: 'We break down the 2.5σ outlier model that powers our transaction anomaly detection — and why simple statistics often outperform complex ML for real-time fraud.',
  },
  {
    date: 'April 28, 2025',
    tag: 'Engineering',
    tagColor: '#FF7A00',
    title: 'Building a real-time risk scoring pipeline with Node.js and PostgreSQL',
    excerpt: 'A deep dive into the architecture behind Riskify\'s risk engine: how we process thousands of scoring requests per minute while keeping latency under 200ms.',
  },
  {
    date: 'April 5, 2025',
    tag: 'Guide',
    tagColor: '#00D924',
    title: 'The 6 signals that predict customer churn and fraud risk',
    excerpt: 'Payment velocity, geographic anomalies, device fingerprinting — the six behavioral patterns that correlate most strongly with high-risk customers across 2,400+ companies.',
  },
  {
    date: 'March 18, 2025',
    tag: 'Company',
    tagColor: '#0A2540',
    title: 'Why we built Riskify: the problem with manual risk review',
    excerpt: 'Risk review teams are drowning in data but starved for insight. Riskify started as a solution to one simple problem: how do you know which customer to look at first?',
  },
];

export default function BlogPage() {
  return (
    <PageShell title="Blog" subtitle="Insights on risk, fraud, and building AI products.">
      <div className="space-y-6">
        {posts.map((p, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all cursor-pointer group">
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-xs font-semibold px-3 py-1 rounded-full"
                style={{ background: `${p.tagColor}18`, color: p.tagColor }}
              >
                {p.tag}
              </span>
              <span className="text-xs text-[#0A2540]/30">{p.date}</span>
            </div>
            <h2 className="font-bold text-[#0A2540] text-lg mb-2 group-hover:text-[#635BFF] transition-colors leading-snug">
              {p.title}
            </h2>
            <p className="text-sm text-[#0A2540]/60 leading-relaxed">{p.excerpt}</p>
            <p className="text-xs text-[#635BFF] mt-4 font-medium">Read more →</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}