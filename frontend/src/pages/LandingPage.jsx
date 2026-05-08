import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import AnimatedGradient from '../components/AnimatedGradient';
import AnimatedCounter  from '../components/AnimatedCounter';

// ─── Static demo data ────────────────────────────────────────────
const riskTrendData = [
  { month: 'Jan', high: 12, medium: 28, low: 60 },
  { month: 'Feb', high: 15, medium: 25, low: 58 },
  { month: 'Mar', high: 9,  medium: 30, low: 62 },
  { month: 'Apr', high: 18, medium: 22, low: 55 },
  { month: 'May', high: 11, medium: 27, low: 65 },
  { month: 'Jun', high: 7,  medium: 20, low: 70 },
  { month: 'Jul', high: 14, medium: 24, low: 58 },
  { month: 'Aug', high: 6,  medium: 18, low: 74 },
];
const riskDistribution = [
  { name: 'Low Risk',    value: 58, color: '#00D924' },
  { name: 'Medium Risk', value: 27, color: '#FF7A00' },
  { name: 'High Risk',   value: 15, color: '#DF1B41' },
];
const recentAlerts = [
  { id: 1, customer: 'Acme Corp',    risk: 'High',   score: 92, change: '+18', reason: 'Payment velocity spike' },
  { id: 2, customer: 'TechFlow Inc', risk: 'Medium', score: 67, change: '+5',  reason: 'Unusual login pattern' },
  { id: 3, customer: 'GlobalTrade',  risk: 'High',   score: 88, change: '+22', reason: 'Geographic anomaly detected' },
  { id: 4, customer: 'SwiftPay',     risk: 'Low',    score: 23, change: '-12', reason: 'Behavior normalized' },
  { id: 5, customer: 'NexGen AI',    risk: 'Medium', score: 55, change: '+8',  reason: 'New device fingerprint' },
];
const customerSegments = [
  { segment: 'Enterprise', count: 142,  avgRisk: 34 },
  { segment: 'Mid-Market', count: 389,  avgRisk: 42 },
  { segment: 'SMB',        count: 1247, avgRisk: 51 },
  { segment: 'Startup',    count: 623,  avgRisk: 38 },
];
const riskColors = { High: '#DF1B41', Medium: '#FF7A00', Low: '#00D924' };
const riskBg     = { High: '#DF1B4115', Medium: '#FF7A0015', Low: '#00D92415' };

// ─── Navbar ──────────────────────────────────────────────────────
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.05)]' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#635BFF] to-[#9F5BFF] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            </div>
            <span className={`text-lg font-bold tracking-tight transition-colors duration-300 ${scrolled ? 'text-[#0A2540]' : 'text-white'}`}>Riskify</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {[['Product','/features'],['Solutions','/guides'],['Pricing','/pricing'],['Docs','/docs']].map(([label, to]) => (
              <Link key={label} to={to} className={`text-sm font-medium transition-colors duration-300 hover:opacity-80 ${scrolled ? 'text-[#0A2540]/70 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'}`}>{label}</Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login"  className={`hidden sm:inline-flex text-sm font-medium transition-colors duration-300 ${scrolled ? 'text-[#0A2540]/70 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'}`}>Sign in</Link>
            <Link to="/signup" className="group relative px-4 py-2 rounded-full text-sm font-semibold text-white bg-[#635BFF] hover:bg-[#5851E0] transition-all duration-300 hover:shadow-lg hover:shadow-[#635BFF]/25 hover:-translate-y-0.5 active:translate-y-0">
              Start free trial <span className="inline-block ml-1 transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

// ─── Hero ────────────────────────────────────────────────────────
const HeroSection = () => (
  <section className="relative min-h-[90vh] flex items-center overflow-hidden">
    <div className="absolute inset-0 bg-[#0A2540]">
      <AnimatedGradient />
      <div className="absolute inset-0 bg-[#0A2540]/30" />
    </div>
    <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px)`, backgroundSize: '60px 60px' }} />
    <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-32 lg:py-40">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/80 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D924] animate-pulse" />
            Now processing 2.4M risk signals daily
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.05] tracking-tight">
            AI-powered{' '}
            <span className="bg-gradient-to-r from-[#A5B4FC] via-[#C4B5FD] to-[#FF7A00] bg-clip-text text-transparent">Risk Intelligence</span>
          </h1>
          <p className="text-lg lg:text-xl text-white/60 leading-relaxed max-w-lg">
            Detect threats before they materialize. Riskify uses advanced machine learning to analyze customer behavior patterns and surface actionable risk insights in real time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/signup" className="group relative px-8 py-4 rounded-full bg-white text-[#0A2540] font-semibold text-base transition-all duration-300 hover:shadow-2xl hover:shadow-white/20 hover:-translate-y-0.5 active:translate-y-0 text-center">
              <span className="flex items-center justify-center gap-2">Get Started
                <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </span>
            </Link>
            <Link to="/login" className="group px-8 py-4 rounded-full text-white font-semibold text-base border border-white/20 backdrop-blur-sm hover:bg-white/10 transition-all duration-300 text-center">Sign in →</Link>
          </div>
          <div className="flex items-center gap-6 pt-4">
            <div className="flex -space-x-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0A2540]" style={{ backgroundImage: `linear-gradient(${135 + i * 45}deg,#667eea,#764ba2)` }} />
              ))}
            </div>
            <p className="text-sm text-white/50">Trusted by <span className="text-white/80 font-semibold">2,400+</span> companies</p>
          </div>
        </div>

        {/* Preview card */}
        <div className="relative hidden lg:block">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#635BFF]/20 to-[#FF7A00]/20 rounded-3xl blur-3xl" />
          <div className="relative bg-white/[0.08] backdrop-blur-2xl rounded-2xl border border-white/[0.12] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">Risk Overview</p>
                <p className="text-white text-2xl font-bold mt-1"><AnimatedCounter end={847} /> <span className="text-sm font-normal text-white/40">customers analyzed</span></p>
              </div>
              <div className="px-3 py-1 rounded-full bg-[#00D924]/15 text-[#00D924] text-xs font-semibold">↓ 12% risk</div>
            </div>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={riskTrendData}>
                  <defs><linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#635BFF" stopOpacity={0.4}/><stop offset="100%" stopColor="#635BFF" stopOpacity={0}/></linearGradient></defs>
                  <Area type="monotone" dataKey="low" stroke="#635BFF" strokeWidth={2} fill="url(#heroGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {recentAlerts.slice(0, 3).map(a => (
                <div key={a.id} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: riskBg[a.risk], color: riskColors[a.risk] }}>{a.risk[0]}</div>
                    <div>
                      <p className="text-white text-xs font-medium leading-none">{a.customer}</p>
                      <p className="text-white/30 text-[10px] mt-0.5">{a.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white text-xs font-bold">{a.score}</p>
                    <p className={`text-[10px] ${a.change.startsWith('-') ? 'text-[#00D924]' : 'text-[#DF1B41]'}`}>{a.change}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─── Stats bar ───────────────────────────────────────────────────
const StatsBar = () => (
  <div className="bg-white border-y border-gray-100 py-12">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x divide-gray-100">
        {[
          { value: 2400, suffix: '+',  label: 'Companies protected', prefix: '' },
          { value: 98.7, suffix: '%',  label: 'Detection accuracy',  prefix: '' },
          { value: 200,  suffix: 'ms', label: 'Avg response time',   prefix: '<' },
          { value: 2.4,  suffix: 'M',  label: 'Risk signals/day',    prefix: '' },
        ].map(({ value, suffix, label, prefix }) => (
          <div key={label} className="text-center lg:px-8">
            <p className="text-3xl lg:text-4xl font-bold text-[#0A2540] tracking-tight">
              <AnimatedCounter end={value} suffix={suffix} prefix={prefix} />
            </p>
            <p className="text-sm text-[#0A2540]/40 mt-2">{label}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Dashboard section ───────────────────────────────────────────
const DashboardSection = () => (
  <section className="bg-[#F6F9FC] py-24 lg:py-32">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <p className="text-[#635BFF] text-sm font-semibold uppercase tracking-wider mb-3">Live Dashboard</p>
        <h2 className="text-3xl lg:text-4xl font-bold text-[#0A2540] tracking-tight">
          Everything you need, <span className="bg-gradient-to-r from-[#635BFF] to-[#FF7A00] bg-clip-text text-transparent">at a glance</span>
        </h2>
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Risk Trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div><p className="text-xs text-[#0A2540]/40 uppercase tracking-wider font-medium">Risk Trend</p><p className="text-lg font-semibold text-[#0A2540] mt-1">8-Month Overview</p></div>
            <div className="flex gap-2">
              {['High','Medium','Low'].map((l,i) => (
                <span key={l} className="text-[10px] font-semibold px-2 py-1 rounded-full" style={{ background: [riskBg.High,riskBg.Medium,'#635BFF15'][i], color: [riskColors.High,riskColors.Medium,'#635BFF'][i] }}>{l}</span>
              ))}
            </div>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={riskTrendData}>
                <defs>
                  {[['hg','#DF1B41'],['mg','#FF7A00'],['lg','#635BFF']].map(([id,c]) => (
                    <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c} stopOpacity={0.15}/><stop offset="100%" stopColor={c} stopOpacity={0}/>
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false}/>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#0A2540',opacity:0.4}}/>
                <YAxis axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#0A2540',opacity:0.4}}/>
                <Tooltip contentStyle={{background:'#0A2540',border:'none',borderRadius:'10px',padding:'8px 14px'}} itemStyle={{color:'#fff',fontSize:'13px'}}/>
                <Area type="monotone" dataKey="high"   stroke="#DF1B41" strokeWidth={2} fill="url(#hg)" name="High"/>
                <Area type="monotone" dataKey="medium" stroke="#FF7A00" strokeWidth={2} fill="url(#mg)" name="Medium"/>
                <Area type="monotone" dataKey="low"    stroke="#635BFF" strokeWidth={2} fill="url(#lg)" name="Low"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <p className="text-xs text-[#0A2540]/40 uppercase tracking-wider font-medium mb-1">Distribution</p>
          <p className="text-lg font-semibold text-[#0A2540] mb-4">Risk Breakdown</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {riskDistribution.map((d,i) => <Cell key={i} fill={d.color}/>)}
                </Pie>
                <Tooltip formatter={v=>`${v}%`} contentStyle={{background:'#0A2540',border:'none',borderRadius:'10px'}} itemStyle={{color:'#fff'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {riskDistribution.map((d,i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{background:d.color}}/><span className="text-[#0A2540]/70">{d.name}</span></div>
                <span className="font-semibold text-[#0A2540]">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div><p className="text-xs text-[#0A2540]/40 uppercase tracking-wider font-medium">Alerts</p><p className="text-lg font-semibold text-[#0A2540] mt-1">Recent Activity</p></div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#DF1B41]/10 text-[#DF1B41] font-semibold">{recentAlerts.filter(a=>a.risk==='High').length} critical</span>
          </div>
          <div className="space-y-1">
            {recentAlerts.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F6F9FC] transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{background:riskBg[a.risk],color:riskColors[a.risk]}}>{a.risk[0]}</div>
                  <div><p className="text-sm font-semibold text-[#0A2540]">{a.customer}</p><p className="text-xs text-[#0A2540]/40">{a.reason}</p></div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#0A2540]">{a.score}</p>
                  <p className={`text-xs font-medium ${a.change.startsWith('-')?'text-[#00D924]':'text-[#DF1B41]'}`}>{a.change}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Segments */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <p className="text-xs text-[#0A2540]/40 uppercase tracking-wider font-medium mb-1">Segments</p>
          <p className="text-lg font-semibold text-[#0A2540] mb-4">Customer Risk</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={customerSegments} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false}/>
                <XAxis dataKey="segment" axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#0A2540',opacity:0.4}}/>
                <YAxis axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#0A2540',opacity:0.4}}/>
                <Tooltip contentStyle={{background:'#0A2540',border:'none',borderRadius:'10px',padding:'8px 14px'}} itemStyle={{color:'#fff',fontSize:'13px'}}/>
                <Bar dataKey="avgRisk" fill="#635BFF" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2.5 mt-4">
            {customerSegments.map((seg,i) => (
              <div key={i} className="flex items-center justify-between hover:bg-[#F6F9FC] -mx-2 px-2 py-1.5 rounded-lg transition-all duration-200">
                <span className="text-sm text-[#0A2540]/70">{seg.segment}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#0A2540]/30">{seg.count.toLocaleString()} accounts</span>
                  <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{width:`${seg.avgRisk}%`,background:seg.avgRisk>45?'#FF7A00':'#635BFF'}}/>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─── How it works ────────────────────────────────────────────────
const HowItWorks = () => {
  const steps = [
    { number:'01', title:'Connect Your Data',     description:'Integrate via API, CSV upload, or real-time webhooks. We support 150+ data sources out of the box.', color:'#635BFF' },
    { number:'02', title:'AI Analyzes Patterns',  description:'Models process millions of behavioral signals per second, identifying anomalies in real time.', color:'#FF7A00' },
    { number:'03', title:'Risk Scores Generated', description:'Every customer gets a dynamic risk score (0–100) with full explainability.', color:'#00D924' },
    { number:'04', title:'Take Action',           description:'Set automated rules, receive smart alerts, or review decisions manually.', color:'#DF1B41' },
  ];
  return (
    <section className="bg-white py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-[#635BFF] text-sm font-semibold uppercase tracking-wider mb-3">How it works</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0A2540] tracking-tight">
            From raw data to{' '}<span className="bg-gradient-to-r from-[#635BFF] to-[#FF7A00] bg-clip-text text-transparent">actionable intelligence</span>
          </h2>
          <p className="text-lg text-[#0A2540]/50 mt-4 leading-relaxed">Four simple steps to transform how your team handles risk.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {steps.map((step, i) => (
            <div key={i} className="group relative bg-[#F6F9FC] rounded-2xl p-8 hover:bg-white hover:shadow-xl hover:shadow-black/[0.04] border border-transparent hover:border-gray-100 transition-all duration-500 hover:-translate-y-2 cursor-default h-full">
              <div className="text-[80px] font-bold leading-none absolute top-4 right-6 opacity-[0.04]" style={{color:step.color}}>{step.number}</div>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-2xl transition-all duration-500 group-hover:scale-110" style={{background:`${step.color}12`,color:step.color}}>
                {['📤','🧠','📊','⚡'][i]}
              </div>
              <h3 className="text-lg font-semibold text-[#0A2540] mb-3">{step.title}</h3>
              <p className="text-sm text-[#0A2540]/50 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Features ────────────────────────────────────────────────────
const FeaturesSection = () => {
  const features = [
    { title:'Real-time Monitoring', description:'Stream-based anomaly detection with sub-200ms response time.', icon:'⚡' },
    { title:'Explainable AI',       description:'Every risk score comes with human-readable reasoning.',          icon:'🧠' },
    { title:'Auto-Remediation',     description:'Set rules to automatically freeze, flag, or escalate risky accounts.', icon:'🔒' },
    { title:'Custom Models',        description:'Train domain-specific models on your historical data.',            icon:'🎯' },
    { title:'Compliance Ready',     description:'SOC 2 Type II, GDPR, and ISO 27001 certified infrastructure.',    icon:'✅' },
    { title:'Team Collaboration',   description:'Shared workspaces, annotation tools, and audit trails built in.', icon:'👥' },
  ];
  return (
    <section className="bg-[#0A2540] py-24 lg:py-32 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#635BFF]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#FF7A00]/5 rounded-full blur-[120px]" />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-[#635BFF] text-sm font-semibold uppercase tracking-wider mb-3">Features</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-white tracking-tight">Everything you need to <span className="text-white/40">stay ahead of risk</span></h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div key={i} className="group bg-white/[0.04] backdrop-blur-sm rounded-2xl p-8 border border-white/[0.06] hover:bg-white/[0.08] hover:border-white/[0.12] transition-all duration-500 hover:-translate-y-1 cursor-default">
              <div className="text-3xl mb-5 group-hover:scale-110 transition-transform duration-300">{f.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-white/40 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── CTA ─────────────────────────────────────────────────────────
const CTASection = () => (
  <section className="bg-white py-24 lg:py-32">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="relative rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#635BFF] via-[#9F5BFF] to-[#FF7A00]" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `radial-gradient(circle at 20% 50%,white 1px,transparent 1px),radial-gradient(circle at 80% 50%,white 1px,transparent 1px)`, backgroundSize: '40px 40px' }} />
        <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-white tracking-tight max-w-2xl mx-auto leading-tight">Ready to transform your risk management?</h2>
          <p className="text-lg text-white/70 mt-6 max-w-xl mx-auto leading-relaxed">Join 2,400+ companies that use Riskify to protect their business. Start your free trial — no credit card required.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Link to="/signup" className="group px-8 py-4 rounded-full bg-white text-[#635BFF] font-semibold text-base hover:shadow-2xl hover:shadow-white/30 transition-all duration-300 hover:-translate-y-0.5">
              Start free trial <span className="inline-block ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
            <Link to="/contact" className="px-8 py-4 rounded-full text-white font-semibold text-base border border-white/30 hover:bg-white/10 transition-all duration-300">Talk to sales</Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─── Footer ──────────────────────────────────────────────────────
const Footer = () => (
  <footer className="bg-[#0A2540] pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-white/[0.06]">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#635BFF] to-[#9F5BFF] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            </div>
            <span className="text-white font-bold text-lg">Riskify</span>
          </div>
          <p className="text-white/30 text-sm leading-relaxed max-w-xs">AI-powered risk intelligence that helps businesses detect, understand, and act on threats before they impact your bottom line.</p>
        </div>

        {[
          { title: 'Product',   links: [{ label:'Features',     to:'/features'     },{ label:'Pricing',       to:'/pricing'      },{ label:'Integrations', to:'/integrations' },{ label:'Changelog',    to:'/changelog'    }] },
          { title: 'Resources', links: [{ label:'Documentation', to:'/docs'         },{ label:'API Reference', to:'/api'          },{ label:'Guides',       to:'/guides'       },{ label:'Blog',         to:'/blog'         }] },
          { title: 'Company',   links: [{ label:'About',         to:'/about'        },{ label:'Careers',       to:'/about'        },{ label:'Security',     to:'/docs'         },{ label:'Contact',      to:'/contact'      }] },
        ].map(col => (
          <div key={col.title}>
            <p className="text-white/60 text-sm font-semibold mb-4">{col.title}</p>
            <ul className="space-y-3">
              {col.links.map(link => (
                <li key={link.label}>
                  <Link to={link.to} className="text-white/30 text-sm hover:text-white/70 transition-colors duration-200">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between pt-8 gap-4">
        <p className="text-white/20 text-xs">© 2025 Riskify, Inc. All rights reserved.</p>
        <div className="flex gap-6">
          {[{label:'Privacy',to:'/docs'},{label:'Terms',to:'/docs'},{label:'Cookie Settings',to:'/docs'}].map(item => (
            <Link key={item.label} to={item.to} className="text-white/20 text-xs hover:text-white/40 transition-colors">{item.label}</Link>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

// ─── Export ───────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white antialiased">
      <Navbar />
      <HeroSection />
      <StatsBar />
      <DashboardSection />
      <HowItWorks />
      <FeaturesSection />
      <CTASection />
      <Footer />
    </div>
  );
}