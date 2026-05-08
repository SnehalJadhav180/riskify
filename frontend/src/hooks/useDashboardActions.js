import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { seedData, scoreAll, getReports } from '../services/api';

export const useDashboardActions = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState({});
  const [message, setMessage] = useState(null);

  const setLoadingKey = (key, val) =>
    setLoading(prev => ({ ...prev, [key]: val }));

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleStartAnalysis = useCallback(() => {
    navigate('/analysis');
  }, [navigate]);

  const handleViewReports = useCallback(() => {
    navigate('/reports');
  }, [navigate]);

  const handleSeedData = useCallback(async () => {
    setLoadingKey('seed', true);
    try {
      const res = await seedData();
      showMsg(res.data.message || 'Seed data created!');
      // Optionally reload page to refresh charts
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      showMsg(err.response?.data?.message || 'Seed data failed', 'error');
    } finally {
      setLoadingKey('seed', false);
    }
  }, []);

  const handleScoreAll = useCallback(async () => {
    setLoadingKey('scoreAll', true);
    try {
      const res = await scoreAll();
      showMsg(res.data.message || 'Score-all complete!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Score-all failed', 'error');
    } finally {
      setLoadingKey('scoreAll', false);
    }
  }, []);

  return {
    loading,
    message,
    handleStartAnalysis,
    handleViewReports,
    handleSeedData,
    handleScoreAll,
  };
};