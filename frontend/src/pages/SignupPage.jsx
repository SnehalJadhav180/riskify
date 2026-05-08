// src/pages/SignupPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function SignupPage() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', company: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth               = useAuthStore(s => s.setAuth);
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await authAPI.signup(form);
      setAuth(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, type = 'text', placeholder = '', required = true) => (
    <div>
      <label className="block text-sm font-medium text-white/60 mb-2">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        required={required}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.10] text-white placeholder-white/20 focus:outline-none focus:border-[#635BFF]/60 focus:bg-white/[0.08] transition-all text-sm"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A2540] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#635BFF]/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#9F5BFF]/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#635BFF] to-[#9F5BFF] flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <span className="text-white font-bold text-xl">Riskify</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-white/40 text-sm mt-1">Free forever. No credit card required.</p>
        </div>

        <div className="bg-white/[0.06] backdrop-blur-2xl rounded-2xl border border-white/[0.10] p-8">
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-[#DF1B41]/10 border border-[#DF1B41]/20 text-[#DF1B41] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {field('name',     'Full name',          'text',     'Jane Smith')}
            {field('email',    'Work email',          'email',    'you@company.com')}
            {field('password', 'Password',            'password', 'Min 8 characters')}
            {field('company',  'Company (optional)',  'text',     'Acme Corp', false)}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#635BFF] hover:bg-[#5851E0] text-white font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#635BFF]/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : 'Create account →'}
            </button>
          </form>

          <p className="text-center text-white/30 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-[#635BFF] hover:text-[#9F5BFF] font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}