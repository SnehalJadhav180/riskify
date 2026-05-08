import { useResolveAlert } from '../../hooks/useDashboard';

const riskColors = { High: '#DF1B41', Medium: '#FF7A00', Low: '#00D924' };
const riskBg     = { High: '#DF1B4115', Medium: '#FF7A0015', Low: '#00D92415' };

export default function AlertsTable({ alerts = [] }) {
  const resolve = useResolveAlert();

  if (!alerts.length) {
    return (
      <p className="text-sm text-[#0A2540]/40 text-center py-8">No active alerts</p>
    );
  }

  return (
    <div className="space-y-2">
      {alerts.map(a => {
        const level  = a.risk || a.risk_level || 'Low';
        const change = a.change ?? (a.score_change > 0 ? `+${a.score_change}` : String(a.score_change ?? 0));
        const name   = a.customer || a.customer_name || '—';

        return (
          <div
            key={a.id}
            className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F6F9FC] transition-all duration-200 group"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: riskBg[level] || riskBg.Low, color: riskColors[level] || riskColors.Low }}
              >
                {level[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0A2540]">{name}</p>
                <p className="text-xs text-[#0A2540]/40">{a.reason}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-[#0A2540]">{a.score}</p>
                <p className={`text-xs font-medium ${String(change).startsWith('-') ? 'text-[#00D924]' : 'text-[#DF1B41]'}`}>
                  {change}
                </p>
              </div>
              <button
                onClick={() => resolve.mutate(a.id)}
                disabled={resolve.isPending}
                className="opacity-0 group-hover:opacity-100 text-xs px-3 py-1 rounded-full bg-[#635BFF] text-white transition-all disabled:opacity-40"
              >
                {resolve.isPending ? '...' : 'Resolve'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}