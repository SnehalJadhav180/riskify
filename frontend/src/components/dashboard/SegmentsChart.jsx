import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

export default function SegmentsChart({ data = [] }) {
  const chartData = data.map(s => ({
    segment: s.segment,
    avgRisk: s.avg_risk ?? s.avgRisk ?? 0,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} barCategoryGap="20%">
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
        <XAxis
          dataKey="segment"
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
        <Bar dataKey="avgRisk" fill="#635BFF" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}