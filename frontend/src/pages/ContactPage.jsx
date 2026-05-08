import { useState } from 'react';
import PageShell from '../components/PageShell';

export default function ContactPage() {
  const [form,    setForm]    = useState({ name: '', email: '', message: '' });
  const [status,  setStatus]  = useState('idle'); // idle | sending | sent | error

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setStatus('sending');
    // mailto fallback — opens email client with prefilled body
    // In production wire to EmailJS, Formspree, or your own /api/contact endpoint
    try {
      const subject = encodeURIComponent(`Riskify Contact: ${form.name}`);
      const body    = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`);
      window.location.href = `mailto:snehaljadhav18012005@gmail.com?subject=${subject}&body=${body}`;
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <PageShell title="Contact" subtitle="Questions, feedback, or just want to say hi — reach out.">
      <div className="grid md:grid-cols-2 gap-8">

        {/* Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <p className="text-xs text-[#0A2540]/40 uppercase tracking-wider mb-3">Email</p>
            <a
              href="mailto:snehaljadhav18012005@gmail.com"
              className="text-[#635BFF] font-medium hover:underline text-sm break-all"
            >
              snehaljadhav18012005@gmail.com
            </a>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <p className="text-xs text-[#0A2540]/40 uppercase tracking-wider mb-3">Built by</p>
            <p className="font-semibold text-[#0A2540]">Snehal Jadhav</p>
            <p className="text-sm text-[#0A2540]/50">Software Engineer</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <p className="text-xs text-[#0A2540]/40 uppercase tracking-wider mb-3">Response time</p>
            <p className="text-sm text-[#0A2540]/70">Usually within 24 hours.</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h2 className="font-bold text-[#0A2540] text-lg mb-6">Send a message</h2>

          {status === 'sent' ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-3">✉️</p>
              <p className="font-semibold text-[#0A2540]">Your email client should have opened.</p>
              <p className="text-sm text-[#0A2540]/50 mt-2">
                If not, email us directly at{' '}
                <a href="mailto:snehaljadhav18012005@gmail.com" className="text-[#635BFF] hover:underline">
                  snehaljadhav18012005@gmail.com
                </a>
              </p>
              <button
                onClick={() => { setForm({ name: '', email: '', message: '' }); setStatus('idle'); }}
                className="mt-4 text-xs text-[#0A2540]/40 hover:text-[#0A2540]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-[#0A2540]/50 block mb-1.5">Your name</label>
                <input
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Jane Doe"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-[#0A2540] placeholder:text-[#0A2540]/25 focus:outline-none focus:border-[#635BFF]/50"
                />
              </div>
              <div>
                <label className="text-xs text-[#0A2540]/50 block mb-1.5">Your email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@company.com"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-[#0A2540] placeholder:text-[#0A2540]/25 focus:outline-none focus:border-[#635BFF]/50"
                />
              </div>
              <div>
                <label className="text-xs text-[#0A2540]/50 block mb-1.5">Message</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="What's on your mind?"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-[#0A2540] placeholder:text-[#0A2540]/25 focus:outline-none focus:border-[#635BFF]/50 resize-none"
                />
              </div>
              {status === 'error' && (
                <p className="text-sm text-[#DF1B41]">Something went wrong. Please email directly.</p>
              )}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full py-3 rounded-xl bg-[#635BFF] text-white font-semibold text-sm hover:bg-[#5851E0] transition-all disabled:opacity-60"
              >
                {status === 'sending' ? 'Opening email…' : 'Send message →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}