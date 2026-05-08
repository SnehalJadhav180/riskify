import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../store/authStore';
import { useDashboard, useAlerts, useScoreAll } from '../hooks/useDashboard';
import { customersAPI } from '../services/api';

import RiskTrendChart from '../components/dashboard/RiskTrendChart';
import RiskPieChart from '../components/dashboard/RiskPieChart';
import AlertsTable from '../components/dashboard/AlertsTable';
import SegmentsChart from '../components/dashboard/SegmentsChart';
import UploadTab from '../components/dashboard/UploadTab';
import { useDashboardActions } from '../hooks/useDashboardActions';
import { useAnalytics } from '../hooks/useAnalytics';
// ─────────────────────────────────────────────
// KPI CARD
// ─────────────────────────────────────────────
function StatCard({ label, value, suffix = '', icon, loading }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="
      glass-card
      gradient-border
      rounded-[32px]
      p-6
      relative
      overflow-hidden
      "
    >

      <div className="flex items-center justify-between mb-5">

        <div>
          <p className="
          text-[12px]
          uppercase
          tracking-[0.18em]
          font-semibold
          soft-text
          mb-3
          ">
            {label}
          </p>

          <h2 className="
          text-[38px]
          font-extrabold
          tracking-[-0.06em]
          text-slate-900
          ">
            {loading ? (
              <div className="w-20 h-8 rounded-xl bg-slate-200 animate-pulse" />
            ) : (
              `${value}${suffix}`
            )}
          </h2>
        </div>

        <div className="
        w-14 h-14
        rounded-2xl
        bg-gradient-to-br
        from-[#6C63FF]
        to-[#9D7BFF]
        flex items-center justify-center
        text-2xl
        text-white
        glow-button
        ">
          {icon}
        </div>

      </div>

    </motion.div>
  );
}

const TABS = ['overview', 'upload', 'alerts', 'segments'];

export default function DashboardPage() {

  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);

  const nav = useNavigate();

  const { data: stats, isLoading, refetch } = useDashboard();
  const { data: alerts = [] } = useAlerts({ status: 'active' });

  const scoreAll = useScoreAll();

  const [tab, setTab] = useState('overview');

  const d = stats || {};

  const kpis = [
    {
      label: 'TOTAL CUSTOMERS',
      value: d.totalCustomers ?? 0,
      icon: '👥',
    },
    {
      label: 'HIGH RISK',
      value:
        d.riskDistribution?.find(r => r.name === 'High Risk')?.value ?? 0,
      suffix: '%',
      icon: '🚨',
    },
    {
      label: 'ACTIVE ALERTS',
      value: d.activeAlerts ?? alerts.length,
      icon: '🔔',
    },
    {
      label: 'MEDIUM RISK',
      value:
        d.riskDistribution?.find(r => r.name === 'Medium Risk')?.value ?? 0,
      suffix: '%',
      icon: '⚠️',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden px-6 py-6">

      {/* TOP GRADIENT */}
      <div className="
      absolute top-[-250px]
      left-[-200px]
      w-[700px]
      h-[700px]
      bg-[#6C63FF]/20
      blur-[120px]
      rounded-full
      " />

      <div className="
      absolute top-[0]
      right-[-200px]
      w-[700px]
      h-[700px]
      bg-[#FF7BC3]/20
      blur-[140px]
      rounded-full
      " />

      {/* NAVBAR */}
      <nav className="
      glass-card
      rounded-[32px]
      px-7
      py-5
      flex items-center justify-between
      mb-8
      relative z-10
      ">

        <div className="flex items-center gap-4">

          <div className="
          w-14 h-14
          rounded-2xl
          bg-gradient-to-br
          from-[#6C63FF]
          to-[#A855F7]
          flex items-center justify-center
          text-white
          shadow-xl
          ">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>

          <div>
            <h1 className="
            text-[26px]
            font-extrabold
            tracking-[-0.05em]
            text-slate-900
            ">
              Riskify
            </h1>

            <p className="soft-text text-sm">
              AI Risk Intelligence Platform
            </p>
          </div>

        </div>

        <div className="flex items-center gap-4">

          <button className="
          px-5 h-11
          rounded-2xl
          bg-white
          text-slate-900
          font-semibold
          shadow-lg
          hover:scale-[1.02]
          transition-all
          ">
            + Seed Data
          </button>

          <button className="
          px-6 h-11
          rounded-2xl
          text-white
          font-semibold
          bg-gradient-to-r
          from-[#6C63FF]
          via-[#8B5CF6]
          to-[#FF7BC3]
          glow-button
          hover:scale-[1.03]
          transition-all
          ">
            ⚡ Score All
          </button>

          <div className="
          w-12 h-12
          rounded-2xl
          bg-gradient-to-br
          from-[#6C63FF]
          to-[#9D7BFF]
          text-white
          font-bold
          flex items-center justify-center
          ">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>

        </div>

      </nav>

      {/* HERO */}
      <div className="
      glass-card
      rounded-[40px]
      p-12
      mb-8
      relative overflow-hidden
      ">

        <div className="
        absolute inset-0
        bg-gradient-to-r
        from-[#6C63FF]
        via-[#9D7BFF]
        to-[#FF8A00]
        opacity-90
        " />

        <div className="
        absolute inset-0
        opacity-[0.08]
        bg-[radial-gradient(circle,white_1px,transparent_1px)]
        bg-[size:18px_18px]
        " />

        <div className="relative z-10 text-center">

          <h1 className="
          text-[72px]
          leading-[0.95]
          font-extrabold
          tracking-[-0.08em]
          text-white
          max-w-4xl
          mx-auto
          ">
            Ready to transform your risk intelligence?
          </h1>

          <p className="
          mt-6
          text-xl
          text-white/80
          max-w-2xl
          mx-auto
          leading-relaxed
          ">
            Monitor customer risk, predictive fraud analysis,
            and business intelligence in one premium AI dashboard.
          </p>

          <div className="flex justify-center gap-4 mt-10">

            <button
onClick={() => {
  scoreAll.mutate();
  refetch();
}}
className="
px-8 h-14
rounded-full
bg-white
text-[#6C63FF]
font-bold
text-lg
hover:scale-[1.03]
transition-all
"
>
  Start Analysis →
</button>

            <button
onClick={() => setTab('alerts')}
className="
px-8 h-14
rounded-full
border border-white/30
bg-white/10
backdrop-blur-xl
text-white
font-semibold
text-lg
hover:bg-white/20
transition-all
"
>
  View Reports
</button>

          </div>

        </div>

      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map(k => (
          <StatCard
            key={k.label}
            {...k}
            loading={isLoading}
          />
        ))}
      </div>

      {/* TABS */}
      <div className="
      glass-card
      rounded-3xl
      p-2
      inline-flex
      gap-2
      mb-8
      ">

        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`
            px-6 py-3
            rounded-2xl
            font-semibold
            capitalize
            transition-all
            ${
              tab === t
                ? `
                bg-gradient-to-r
                from-[#6C63FF]
                to-[#9D7BFF]
                text-white
                shadow-lg
                `
                : `
                text-slate-500
                hover:text-slate-900
                `
            }
            `}
          >
            {t}
          </button>
        ))}

      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">

          <div className="
          lg:col-span-2
          glass-card
          rounded-[32px]
          p-8
          ">

            <div className="flex items-center justify-between mb-8">

              <div>
                <p className="
                text-[12px]
                uppercase
                tracking-[0.18em]
                font-semibold
                soft-text
                mb-2
                ">
                  ANALYTICS
                </p>

                <h2 className="
                text-[32px]
                font-extrabold
                tracking-[-0.05em]
                text-slate-900
                ">
                  Risk Trend Overview
                </h2>
              </div>

            </div>

            <div className="h-72">
              <RiskTrendChart data={d.riskTrendData || []} />
            </div>

          </div>

          <div className="
          glass-card
          rounded-[32px]
          p-8
          ">

            <h2 className="
            text-[28px]
            font-extrabold
            tracking-[-0.05em]
            text-slate-900
            mb-8
            ">
              Risk Breakdown
            </h2>

            <div className="h-64">
              <RiskPieChart data={d.riskDistribution || []} />
            </div>

          </div>

          <div className="
          lg:col-span-3
          glass-card
          rounded-[32px]
          p-8
          ">

            <h2 className="
            text-[32px]
            font-extrabold
            tracking-[-0.05em]
            text-slate-900
            mb-8
            ">
              Recent Alerts
            </h2>

            <AlertsTable alerts={d.recentAlerts || []} />

          </div>

        </div>
      )}

      {tab === 'upload' && (
        <UploadTab />
      )}

      {tab === 'alerts' && (
        <div className="glass-card rounded-[32px] p-8">
          <AlertsTable alerts={alerts} />
        </div>
      )}

      {tab === 'segments' && (
        <div className="grid lg:grid-cols-2 gap-6">

          <div className="glass-card rounded-[32px] p-8">
            <SegmentsChart data={d.customerSegments || []} />
          </div>

          <div className="glass-card rounded-[32px] p-8">

            <h2 className="
            text-[30px]
            font-extrabold
            tracking-[-0.05em]
            mb-8
            ">
              Segment Breakdown
            </h2>

            <div className="space-y-5">

              {(d.customerSegments || []).map((seg, i) => {

                const risk =
                  seg.avg_risk ??
                  seg.avgRisk ??
                  0;

                return (
                  <div
                    key={i}
                    className="
                    p-5
                    rounded-3xl
                    bg-white/50
                    border border-white/40
                    "
                  >

                    <div className="flex justify-between mb-4">

                      <span className="font-bold text-slate-900">
                        {seg.segment}
                      </span>

                      <span className="soft-text">
                        {seg.count} accounts
                      </span>

                    </div>

                    <div className="
                    h-3
                    rounded-full
                    bg-slate-200
                    overflow-hidden
                    ">

                      <div
                        className="
                        h-full
                        rounded-full
                        bg-gradient-to-r
                        from-[#6C63FF]
                        to-[#FF7BC3]
                        "
                        style={{
                          width: `${Math.min(risk, 100)}%`
                        }}
                      />

                    </div>

                  </div>
                );
              })}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}