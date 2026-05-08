import { Link, useNavigate } from 'react-router-dom';

export default function PageShell({ title, subtitle, children }) {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-[#F6F9FC]">
      {/* Mini navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#635BFF] to-[#9F5BFF] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span className="font-bold text-[#0A2540]">Riskify</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/login"  className="text-sm text-[#0A2540]/60 hover:text-[#0A2540]">Sign in</Link>
          <Link to="/signup" className="text-sm px-4 py-2 rounded-full bg-[#635BFF] text-white hover:bg-[#5851E0] transition-all">Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-[#0A2540] py-16 px-6 text-center">
        <h1 className="text-3xl lg:text-4xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-white/50 mt-3 text-lg max-w-xl mx-auto">{subtitle}</p>}
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        {children}
      </div>

      {/* Mini footer */}
      <div className="border-t border-gray-100 py-8 text-center text-xs text-[#0A2540]/30">
        © 2025 Riskify, Inc. All rights reserved.
      </div>
    </div>
  );
}