import PageShell from '../components/PageShell';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <PageShell title="About Riskify" subtitle="Built by a developer who believes risk intelligence should be accessible to every business.">

      {/* Founder card */}
      <div className="bg-white rounded-2xl p-8 border border-gray-100 mb-8 flex flex-col md:flex-row gap-8 items-start">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#9F5BFF] flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
          SJ
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#0A2540]">Snehal Jadhav</h2>
          <p className="text-[#635BFF] font-semibold text-sm mt-1 mb-4">Software Engineer</p>
          <p className="text-[#0A2540]/70 leading-relaxed mb-4">
            I'm a software engineer passionate about building AI-powered tools that solve real business problems.
            Riskify started as a personal project to explore how machine learning can be applied to customer risk analysis
            — turning raw transaction data into actionable insights that help companies protect themselves from fraud,
            churn, and financial exposure.
          </p>
          <p className="text-[#0A2540]/70 leading-relaxed mb-4">
            The stack is modern (React, Vite, Node.js, PostgreSQL) and the AI is practical — rule-based scoring
            enhanced with statistical anomaly detection and optional OpenAI-powered explanations. The goal was always
            to make risk intelligence feel less like a compliance checkbox and more like a live co-pilot for your
            business decisions.
          </p>
          <p className="text-[#0A2540]/70 leading-relaxed">
            If you're building something similar or want to collaborate, feel free to reach out.
          </p>
          <div className="mt-5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#635BFF] text-white text-sm font-semibold hover:bg-[#5851E0] transition-all"
            >
              Get in touch →
            </Link>
          </div>
        </div>
      </div>

      {/* Mission */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {[
          { icon: '🎯', title: 'Mission', desc: 'Make customer risk intelligence accessible to companies of every size — not just Fortune 500 enterprises with dedicated fraud teams.' },
          { icon: '🧠', title: 'Approach', desc: 'Practical AI over theoretical perfection. Rule-based engines, statistical anomaly detection, and LLM explanations working together.' },
          { icon: '🔒', title: 'Values', desc: 'Transparency in every risk decision. No black boxes. Every score comes with an explanation you can read and act on.' },
        ].map(item => (
          <div key={item.title} className="bg-white rounded-2xl p-6 border border-gray-100 text-center">
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="font-semibold text-[#0A2540] mb-2">{item.title}</h3>
            <p className="text-sm text-[#0A2540]/60 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <div className="bg-[#0A2540] rounded-2xl p-6 text-white">
        <h3 className="font-bold text-lg mb-4">Tech Stack</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { layer: 'Frontend', stack: 'React + Vite + Tailwind + Recharts' },
            { layer: 'Backend',  stack: 'Node.js + Express + REST API' },
            { layer: 'Database', stack: 'PostgreSQL + UUID + JSONB' },
            { layer: 'AI',       stack: 'Rule engine + OpenAI (optional)' },
          ].map(t => (
            <div key={t.layer} className="bg-white/[0.06] rounded-xl p-4">
              <p className="text-white/40 text-xs mb-1">{t.layer}</p>
              <p className="text-white text-sm font-medium">{t.stack}</p>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}