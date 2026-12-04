import React from 'react';
import {
  PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';

const COLORS = {
  LOW: '#22c55e',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#7c3aed',
};

const RiskBreakdownChart = ({ data = [] }) => {
  if (!data || data.length === 0 || data.every(d => d.count === 0)) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', opacity: 0.5 }}>
        No breakdown data. Run an analysis first.
      </div>
    );
  }

  const chartData = data.filter(d => d.count > 0).map(d => ({
    name: d.level,
    value: d.count,
    percentage: d.percentage,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={({ name, percentage }) => `${name} ${percentage}%`}
        >
          {chartData.map((entry) => (
            <Cell key={entry.name} fill={COLORS[entry.name] || '#6b7280'} />
          ))}
        </Pie>
        <Tooltip formatter={(val, name) => [val, name]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default RiskBreakdownChart;