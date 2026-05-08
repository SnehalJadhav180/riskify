export function calculateRisk(customer) {

  let score = 0;

  // ─────────────────────────────
  // PAYMENT FAILURES
  // ─────────────────────────────
  if (customer.failed_payments >= 5) {
    score += 35;
  } else if (customer.failed_payments >= 3) {
    score += 25;
  } else if (customer.failed_payments >= 1) {
    score += 10;
  }

  // ─────────────────────────────
  // CHARGEBACKS
  // ─────────────────────────────
  if (customer.chargebacks >= 3) {
    score += 30;
  } else if (customer.chargebacks >= 1) {
    score += 15;
  }

  // ─────────────────────────────
  // TRANSACTION AMOUNT
  // ─────────────────────────────
  if (customer.transaction_amount >= 100000) {
    score += 25;
  } else if (customer.transaction_amount >= 50000) {
    score += 15;
  } else if (customer.transaction_amount >= 10000) {
    score += 8;
  }

  // ─────────────────────────────
  // ACCOUNT AGE
  // ─────────────────────────────
  if (customer.account_age_days <= 30) {
    score += 25;
  } else if (customer.account_age_days <= 90) {
    score += 15;
  }

  // ─────────────────────────────
  // LOGIN ANOMALIES
  // ─────────────────────────────
  if (customer.login_attempts >= 10) {
    score += 20;
  } else if (customer.login_attempts >= 5) {
    score += 10;
  }

  // ─────────────────────────────
  // COUNTRY RISK
  // ─────────────────────────────
  const highRiskCountries = ['RU', 'NG', 'KP', 'IR'];

  if (highRiskCountries.includes(customer.country)) {
    score += 20;
  }

  // ─────────────────────────────
  // EMAIL DOMAIN CHECK
  // ─────────────────────────────
  if (
    customer.email?.includes('tempmail') ||
    customer.email?.includes('fake') ||
    customer.email?.includes('spam')
  ) {
    score += 20;
  }

  // ─────────────────────────────
  // FINAL RISK LEVEL
  // ─────────────────────────────
  let risk_level = 'Low Risk';

  if (score >= 70) {
    risk_level = 'High Risk';
  } else if (score >= 40) {
    risk_level = 'Medium Risk';
  }

  return {
    risk_score: Math.min(score, 100),
    risk_level,
  };
}