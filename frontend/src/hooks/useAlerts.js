import { useState, useEffect, useCallback } from 'react';
import { getAnalyticsOverview, getAnalyticsTrend, getAnalyticsBreakdown } from '../services/api';

export const useAnalytics = () => {
  const [overview, setOverview] = useState(null);
  const [trend, setTrend] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ovRes, trRes, brRes] = await Promise.all([
        getAnalyticsOverview(),
        getAnalyticsTrend(30),
        getAnalyticsBreakdown(),
      ]);
      setOverview(ovRes.data);
      setTrend(trRes.data);
      setBreakdown(brRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { overview, trend, breakdown, loading, error, refetch: fetchAll };
};