// src/components/Navbar.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import logo from '../assets/riskify-logo.png';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { token, user, logout } = useAuthStore(s => ({ token: s.token, user: s.user, logout: s.logout }));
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
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="Riskify"
              className="h-10 w-auto object-contain transition-all duration-300"
              style={{ filter: scrolled ? 'none' : 'brightness(0) invert(1)' }}
            />
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-8">
            {[['Product','/features'],['Solutions','/guides'],['Pricing','/pricing'],['Docs','/docs']].map(([label,to]) => (
              <Link key={label} to={to} className={`text-sm font-medium transition-colors duration-300 ${
                scrolled ? 'text-[#0A2540]/60 hover:text-[#0A2540]' : 'text-white/60 hover:text-white'
              }`}>{label}</Link>
            ))}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {token ? (
              <>
                <Link to="/dashboard" className={`hidden sm:inline-flex text-sm font-medium transition-colors ${
                  scrolled ? 'text-[#0A2540]/60 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'
                }`}>Dashboard</Link>
                <button onClick={handleLogout} className="px-4 py-2 rounded-full text-sm font-semibold text-white bg-[#5B21B6] hover:bg-[#4C1D95] transition-all hover:shadow-lg hover:shadow-purple-900/40">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={`hidden sm:inline-flex text-sm font-medium transition-colors ${
                  scrolled ? 'text-[#0A2540]/60 hover:text-[#0A2540]' : 'text-white/70 hover:text-white'
                }`}>Sign in</Link>
                <Link to="/signup" className="group px-4 py-2 rounded-full text-sm font-semibold text-white bg-[#5B21B6] hover:bg-[#4C1D95] transition-all hover:shadow-lg hover:shadow-purple-900/40 hover:-translate-y-0.5">
                  Start free <span className="inline-block ml-1 group-hover:translate-x-0.5 transition-transform">→</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}