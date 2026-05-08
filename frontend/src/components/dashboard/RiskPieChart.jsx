import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function RiskPieChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%" cy="50%"
          innerRadius={60} outerRadius={90}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Pie>
        <Tooltip
          formatter={v => `${v}%`}
          contentStyle={{ background: '#0A2540', border: 'none', borderRadius: '10px' }}
          itemStyle={{ color: '#fff' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}