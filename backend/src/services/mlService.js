const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

class MLService {
  async checkHealth() {
    try {
      const response = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 5000 });
      return response.data;
    } catch (error) {
      throw new Error(`ML Service unreachable: ${error.message}`);
    }
  }

  async predictFromCSVBuffer(buffer, filename = 'upload.csv') {
    try {
      const form = new FormData();
      form.append('file', buffer, {
        filename,
        contentType: 'text/csv',
      });

      const response = await axios.post(`${ML_SERVICE_URL}/predict/csv`, form, {
        headers: form.getHeaders(),
        timeout: 120000, // 2 minutes for large files
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`ML Service error: ${error.response.data.detail || error.response.statusText}`);
      }
      throw new Error(`ML Service request failed: ${error.message}`);
    }
  }

  async predictFromJSON(customers) {
    try {
      const response = await axios.post(
        `${ML_SERVICE_URL}/predict/json`,
        { customers },
        { timeout: 60000 }
      );
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`ML Service error: ${error.response.data.detail}`);
      }
      throw new Error(`ML Service request failed: ${error.message}`);
    }
  }

  async retrain() {
    try {
      const response = await axios.post(`${ML_SERVICE_URL}/train`, {}, { timeout: 300000 });
      return response.data;
    } catch (error) {
      throw new Error(`Retraining failed: ${error.message}`);
    }
  }

  async getModelInfo() {
    try {
      const response = await axios.get(`${ML_SERVICE_URL}/model/info`, { timeout: 10000 });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get model info: ${error.message}`);
    }
  }

  // Transform ML predictions to match your existing frontend shape
  transformForFrontend(mlResponse) {
    const { predictions, summary } = mlResponse;

    // Sort by risk score descending
    const sortedPredictions = [...predictions].sort((a, b) => b.risk_score - a.risk_score);

    return {
      customers: sortedPredictions.map((pred, index) => ({
        id: pred.id || `CUST-${index + 1}`,
        customer_id: pred.customer_id,
        name: pred.name,
        email: pred.email,
        riskLevel: pred.risk_level,        // 'Low', 'Medium', 'High'
        riskScore: pred.risk_score,         // 0-100
        confidence: pred.confidence,        // 0-100
        fraudProbability: pred.fraud_probability,
        anomalyDetected: pred.anomaly_detected,
        anomalyScore: pred.anomaly_score,
        probabilities: pred.probabilities,
        riskFactors: pred.risk_factors,
        features: pred.features,
        // Legacy fields for backward compat
        risk_level: pred.risk_level,
        risk_score: pred.risk_score,
      })),
      summary: {
        ...summary,
        totalCustomers: summary.total_customers,
        highRisk: summary.high_risk_count,
        mediumRisk: summary.medium_risk_count,
        lowRisk: summary.low_risk_count,
        anomalies: summary.anomaly_count,
        avgRiskScore: summary.average_risk_score,
        avgConfidence: summary.average_confidence,
        distribution: summary.risk_distribution,
      },
      alerts: sortedPredictions
        .filter(p => p.risk_level === 'High' || p.anomaly_detected)
        .slice(0, 10)
        .map(p => ({
          id: p.id,
          type: p.anomaly_detected ? 'ANOMALY' : 'HIGH_RISK',
          severity: p.risk_level,
          customer: p.name,
          score: p.risk_score,
          confidence: p.confidence,
          reasons: p.risk_factors.map(f => f.factor),
          timestamp: new Date().toISOString(),
        })),
    };
  }
}

module.exports = new MLService();