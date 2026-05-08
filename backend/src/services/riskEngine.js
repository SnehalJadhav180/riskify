// Rule-based risk scoring with weighted factors
function scoreCustomer({ transactions = [], accountAgeDays = 0, country = '', segment = 'SMB' }) {
  let score = 10;
  const factors = [];

  // 1. Transaction velocity (last 24h)
  const recent = transactions.filter(t => {
    const age = (Date.now() - new Date(t.created_at)) / 3600000;
    return age <= 24;
  });
  if (recent.length > 20) { score += 30; factors.push({ key: 'payment_velocity', label: 'Payment velocity spike', weight: 30 }); }
  else if (recent.length > 10) { score += 15; factors.push({ key: 'payment_velocity', label: 'Elevated transaction rate', weight: 15 }); }

  // 2. Large transactions
  const largeCount = transactions.filter(t => parseFloat(t.amount) > 10000).length;
  if (largeCount > 3) { score += 20; factors.push({ key: 'large_transactions', label: 'Multiple large transactions', weight: 20 }); }

  // 3. Multiple countries
  const countries = [...new Set(transactions.map(t => t.country).filter(Boolean))];
  if (countries.length > 3) { score += 25; factors.push({ key: 'geo_anomaly', label: 'Geographic anomaly detected', weight: 25 }); }

  // 4. Multiple devices
  const devices = [...new Set(transactions.map(t => t.device_fingerprint).filter(Boolean))];
  if (devices.length > 5) { score += 15; factors.push({ key: 'device_fingerprint', label: 'New device fingerprint', weight: 15 }); }

  // 5. Account age
  if (accountAgeDays < 7) { score += 20; factors.push({ key: 'new_account', label: 'New account risk', weight: 20 }); }
  else if (accountAgeDays < 30) { score += 10; factors.push({ key: 'young_account', label: 'Young account', weight: 10 }); }

  // 6. Failed transactions
  const failed = transactions.filter(t => t.status === 'failed').length;
  if (failed > 5) { score += 15; factors.push({ key: 'failed_txns', label: 'High failed transaction rate', weight: 15 }); }

  score = Math.min(100, Math.max(0, score));
  const level = score >= 75 ? 'High' : score >= 40 ? 'Medium' : 'Low';

  return { score, level, factors };
}

function detectAnomalies(transactions) {
  const anomalies = [];
  if (!transactions.length) return anomalies;

  const amounts = transactions.map(t => parseFloat(t.amount));
  const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const stdDev = Math.sqrt(amounts.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / amounts.length);

  transactions.forEach(t => {
    if (Math.abs(parseFloat(t.amount) - mean) > 2.5 * stdDev) {
      anomalies.push({ transaction_id: t.id, amount: t.amount, reason: 'Statistical outlier (2.5σ)' });
    }
  });

  return anomalies;
}

module.exports = { scoreCustomer, detectAnomalies };