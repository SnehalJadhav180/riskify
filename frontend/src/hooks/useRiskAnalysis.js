import { useState, useCallback } from 'react';
import riskApi from '../services/riskApi';

export function useRiskAnalysis() {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [mlStatus, setMlStatus] = useState(null);

  const analyzeCSV = useCallback(async (file) => {
    setLoading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const result = await riskApi.analyzeCSV(file, (pct) => {
        setUploadProgress(pct);
      });

      if (result.success) {
        setAnalysisResult(result.data);
        return result.data;
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Analysis failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkMLHealth = useCallback(async () => {
    try {
      const health = await riskApi.getHealth();
      setMlStatus(health);
      return health;
    } catch (err) {
      setMlStatus({ success: false, error: 'ML service offline' });
      return null;
    }
  }, []);

  const retrain = useCallback(async () => {
    setLoading(true);
    try {
      const result = await riskApi.retrain();
      return result;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    uploadProgress,
    error,
    analysisResult,
    mlStatus,
    analyzeCSV,
    checkMLHealth,
    retrain,
    // Derived data for existing dashboard components
    customers: analysisResult?.customers || [],
    summary: analysisResult?.summary || {},
    alerts: analysisResult?.alerts || [],
  };
}