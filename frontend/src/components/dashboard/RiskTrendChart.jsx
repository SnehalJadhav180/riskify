import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

export default function RiskTrendChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          {[['highGrad','#DF1B41'],['medGrad','#FF7A00'],['lowGrad','#635BFF']].map(([id, color]) => (
            <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={color} stopOpacity={0.15} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
        <XAxis
          dataKey="month"
          axisLine={false} tickLine={false}
          tick={{ fontSize: 11, fill: '#0A2540', opacity: 0.4 }}
        />
        <YAxis
          axisLine={false} tickLine={false}
          tick={{ fontSize: 11, fill: '#0A2540', opacity: 0.4 }}
        />
        <Tooltip
          contentStyle={{ background: '#0A2540', border: 'none', borderRadius: '10px', padding: '8px 14px' }}
          itemStyle={{ color: '#fff', fontSize: '13px' }}
        />
        <Area type="monotone" dataKey="high"   stroke="#DF1B41" strokeWidth={2} fill="url(#highGrad)" name="High" />
        <Area type="monotone" dataKey="medium" stroke="#FF7A00" strokeWidth={2} fill="url(#medGrad)"  name="Medium" />
        <Area type="monotone" dataKey="low"    stroke="#635BFF" strokeWidth={2} fill="url(#lowGrad)"  name="Low" />
      </AreaChart>
    </ResponsiveContainer>
  );
}