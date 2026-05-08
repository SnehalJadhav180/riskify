import PageShell from '../components/PageShell';

const endpoints = [
  { method: 'POST', path: '/api/auth/signup',              auth: false, body: '{ name, email, password, company }',      response: '{ token, user }' },
  { method: 'POST', path: '/api/auth/login',               auth: false, body: '{ email, password }',                    response: '{ token, user }' },
  { method: 'GET',  path: '/api/auth/me',                  auth: true,  body: '—',                                       response: '{ id, name, email, company }' },
  { method: 'GET',  path: '/api/dashboard/stats',          auth: true,  body: '—',                                       response: '{ totalCustomers, riskDistribution, riskTrendData, customerSegments, recentAlerts, activeAlerts }' },
  { method: 'GET',  path: '/api/customers',                auth: true,  body: '—',                                       response: 'Customer[] with latest score' },
  { method: 'POST', path: '/api/customers',                auth: true,  body: '{ name, email, segment, country, account_age_days }', response: 'Customer' },
  { method: 'GET',  path: '/api/customers/:id',            auth: true,  body: '—',                                       response: 'Customer + transactions + riskHistory + alerts' },
  { method: 'POST', path: '/api/customers/bulk-import',    auth: true,  body: '{ customers: Customer[] }',               response: '{ imported }' },
  { method: 'POST', path: '/api/customers/upload-csv',     auth: true,  body: 'multipart/form-data { file }',            response: '{ imported, total }' },
  { method: 'POST', path: '/api/risk/:id/score',           auth: true,  body: '—',                                       response: '{ score, level, factors, explanation, actions, anomalies, scoreChange }' },
  { method: 'POST', path: '/api/risk/score-all',           auth: true,  body: '—',                                       response: '{ scored, results[] }' },
  { method: 'POST', path: '/api/risk/:id/transactions',    auth: true,  body: '{ amount, type, status, ip_address, device_fingerprint, country }', response: 'Transaction' },
  { method: 'GET',  path: '/api/alerts',                   auth: true,  body: '?status=active&level=High',               response: 'Alert[]' },
  { method: 'PATCH',path: '/api/alerts/:id/resolve',       auth: true,  body: '—',                                       response: 'Alert' },
];

const methodColors = { GET: '#00D924', POST: '#635BFF', PATCH: '#FF7A00', DELETE: '#DF1B41' };

export default function APIPage() {
  return (
    <PageShell title="API Reference" subtitle="Full REST API. All endpoints require Bearer token unless noted.">
      <div className="space-y-3">
        {endpoints.map((e, i) => (
          <div key={i} className="bg-white rounded-xl p-5 border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-lg"
                style={{ background: `${methodColors[e.method]}18`, color: methodColors[e.method] }}
              >
                {e.method}
              </span>
              <code className="text-sm font-mono text-[#0A2540] font-semibold">{e.path}</code>
              {!e.auth && (
                <span className="text-xs bg-gray-100 text-[#0A2540]/40 px-2 py-0.5 rounded-full ml-auto">public</span>
              )}
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#0A2540]/40 mb-1">Request body / params</p>
                <code className="text-xs bg-[#F6F9FC] text-[#0A2540]/70 p-2 rounded-lg block">{e.body}</code>
              </div>
              <div>
                <p className="text-xs text-[#0A2540]/40 mb-1">Response</p>
                <code className="text-xs bg-[#F6F9FC] text-[#0A2540]/70 p-2 rounded-lg block">{e.response}</code>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 bg-[#0A2540] rounded-2xl p-6 text-white/70 text-sm font-mono">
        <p className="text-white font-semibold mb-2">Authentication header</p>
        <p>Authorization: Bearer {'<your_jwt_token>'}</p>
      </div>
    </PageShell>
  );
}