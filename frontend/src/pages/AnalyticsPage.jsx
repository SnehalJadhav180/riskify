```jsx id="s2n8kp"
import { useAnalytics } from '../hooks/useAnalytics';
import RiskTrendChart from '../components/charts/RiskTrendChart';
import RiskBreakdownChart from '../components/charts/RiskBreakdownChart';

const {
  overview,
  trend,
  breakdown,
  loading,
  error
} = useAnalytics();

if (loading) return <div>Loading analytics...</div>;

if (error) {
  return (
    <div className="text-red-500 text-lg font-semibold">
      Error: {error}
    </div>
  );
}

// Replace your existing chart sections with this:

<RiskTrendChart data={trend || []} />

<RiskBreakdownChart data={breakdown || []} />
```
