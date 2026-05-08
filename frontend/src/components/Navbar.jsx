// src/components/Navbar.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore(s => ({
    isAuthenticated: !!s.token,
    user: s.user,
    logout: s.logout,
  }));
  const navigate = useNavigate();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.06)]' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#635BFF] to-[#9F5BFF] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <span className={`text-lg font-bold tracking-tight transition-colors duration-300 ${
              scrolled ? 'text-[#0A2540]' : 'text-white'
            }`}>Riskify</span>
          </Link>

          {/* Center nav */}
          <div className="hidden md:flex items-center gap-8">
            {[['Product', '/features'], ['Solutions', '/guides'], ['Pricing', '/pricing'], ['Docs', '/docs']].map(([label, to]) => (
              <Link key={label} to={to} className={`text-sm font-medium transition-colors duration-300 hover:opacity-80 ${
                scrolled ? 'text-[#0A2540]/70 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'
              }`}>{label}</Link>
            ))}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className={`hidden sm:inline-flex text-sm font-medium transition-colors ${
                  scrolled ? 'text-[#0A2540]/70 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'
                }`}>Dashboard</Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full text-sm font-semibold text-white bg-[#635BFF] hover:bg-[#5851E0] transition-all duration-300 hover:shadow-lg hover:shadow-[#635BFF]/25"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={`hidden sm:inline-flex text-sm font-medium transition-colors duration-300 ${
                  scrolled ? 'text-[#0A2540]/70 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'
                }`}>Sign in</Link>
                <Link to="/signup" className="group relative px-4 py-2 rounded-full text-sm font-semibold text-white bg-[#635BFF] hover:bg-[#5851E0] transition-all duration-300 hover:shadow-lg hover:shadow-[#635BFF]/25 hover:-translate-y-0.5 active:translate-y-0">
                  Start free trial <span className="inline-block ml-1 transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}