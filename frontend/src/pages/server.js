// backend/server.js — replace the entire scoreCustomer function

function scoreCustomer(row) {
  // ── FIELD EXTRACTION (handles both casings PapaParse may produce) ──────────
  const creditScore    = Number(row.CreditScore    ?? row.creditscore    ?? row.credit_score    ?? 650);
  const age            = Number(row.Age            ?? row.age            ?? 40);
  const tenure         = Number(row.Tenure         ?? row.tenure         ?? 5);
  const balance        = Number(row.Balance        ?? row.balance        ?? 0);
  const numProducts    = Number(row.NumOfProducts  ?? row.numofproducts  ?? row.num_of_products ?? 1);
  const isActiveMember = Number(row.IsActiveMember ?? row.isactivemember ?? row.is_active_member ?? 1);
  const estimatedSalary= Number(row.EstimatedSalary?? row.estimatedsalary?? row.estimated_salary ?? 50000);
  const exited         = Number(row.Exited         ?? row.exited         ?? 0);
  const geography      = String(row.Geography      ?? row.geography      ?? '').toLowerCase();
  const gender         = String(row.Gender         ?? row.gender         ?? '').toLowerCase();

  // ── DEBUG LOG (remove after confirming it works) ──────────────────────────
  console.log('[scoreCustomer] raw row sample:', {
    CreditScore: row.CreditScore, Age: row.Age, Balance: row.Balance,
    IsActiveMember: row.IsActiveMember, Exited: row.Exited, NumOfProducts: row.NumOfProducts
  });
  console.log('[scoreCustomer] parsed values:', { creditScore, age, tenure, balance, numProducts, isActiveMember, exited });

  let score = 0;
  const reasons = [];
  const actions = [];

  // ── CREDIT SCORE (lower = higher risk) ──────────────────────────────────
  if (creditScore < 400)       { score += 35; reasons.push(`Very low credit score (${creditScore})`); }
  else if (creditScore < 550)  { score += 22; reasons.push(`Low credit score (${creditScore})`); }
  else if (creditScore < 650)  { score += 10; reasons.push(`Below-average credit score (${creditScore})`); }
  else if (creditScore >= 750) { score -= 10; } // good credit reduces risk

  // ── BALANCE (zero balance is a churn/risk signal) ──────────────────────
  if (balance === 0)            { score += 20; reasons.push('Zero account balance — possible dormant/churned account'); }
  else if (balance > 150000)    { score += 12; reasons.push(`Unusually high balance (${balance.toLocaleString()})`); }

  // ── AGE ──────────────────────────────────────────────────────────────────
  if (age < 25)                 { score += 15; reasons.push(`Young customer (${age}) — limited credit history`); }
  else if (age > 60)            { score += 10; reasons.push(`Older customer (${age}) — elevated churn risk`); }

  // ── TENURE (new or very old customers churn more) ─────────────────────
  if (tenure === 0)             { score += 18; reasons.push('No tenure — brand new customer, high churn risk'); }
  else if (tenure <= 1)         { score += 10; reasons.push(`Very short tenure (${tenure} year)`); }
  else if (tenure >= 9)         { score += 5;  reasons.push(`Long tenure (${tenure} yrs) — check engagement`); }

  // ── PRODUCTS (1 product = high churn risk, 3+ = risk of overextension) ─
  if (numProducts === 1)        { score += 15; reasons.push('Only 1 product — high churn probability'); }
  else if (numProducts >= 3)    { score += 20; reasons.push(`${numProducts} products — potential overextension`); }

  // ── ACTIVE MEMBER ────────────────────────────────────────────────────────
  if (isActiveMember === 0)     { score += 25; reasons.push('Inactive member — strong churn predictor'); }
  else                          { score -= 10; } // active = lower risk

  // ── EXITED (already churned — treat as highest risk signal) ─────────────
  if (exited === 1)             { score += 40; reasons.push('Customer has already exited/churned'); }

  // ── GEOGRAPHY ────────────────────────────────────────────────────────────
  if (geography === 'germany')  { score += 8;  reasons.push('Germany geography — higher historical churn rate'); }

  // ── SALARY (very low salary adds risk) ──────────────────────────────────
  if (estimatedSalary < 30000)  { score += 8;  reasons.push(`Low estimated salary (${estimatedSalary.toLocaleString()})`); }

  // ── CLAMP score 0–100 ────────────────────────────────────────────────────
  score = Math.min(Math.max(Math.round(score), 0), 100);

  // ── CLASSIFY ─────────────────────────────────────────────────────────────
  const level = score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low';

  // ── DEFAULT REASONS/ACTIONS ──────────────────────────────────────────────
  if (reasons.length === 0) reasons.push('No significant risk signals detected');

  if (actions.length === 0) {
    if (level === 'High')        actions.push('Immediate account review required', 'Assign retention specialist', 'Flag for compliance check');
    else if (level === 'Medium') actions.push('Schedule retention call', 'Offer loyalty incentive', 'Monitor for 30 days');
    else                         actions.push('Continue standard monitoring');
  } else {
    if (level === 'High')        actions.push('Immediate account review required', 'Assign retention specialist');
    else if (level === 'Medium') actions.push('Schedule retention call', 'Monitor closely');
    else                         actions.push('Continue standard monitoring');
  }

  console.log(`[scoreCustomer] result: score=${score}, level=${level}`);

  return { score, level, reasons, actions };
}
// backend/server.js — replace the customer object inside the upload for-loop

const customer = {
  id: `c_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  // Identity
  name: String(row.Surname ?? row.surname ?? row.name ?? row.Name ?? `Customer_${Math.random().toString(36).slice(2)}`),
  email: String(row.email ?? row.Email ?? `${row.CustomerId ?? row.customerid ?? ''}@imported.com`),
  // Churn_Modelling specific fields (pass raw so scoreCustomer reads them)
  CreditScore:     row.CreditScore    ?? row.creditscore,
  Age:             row.Age            ?? row.age,
  Tenure:          row.Tenure         ?? row.tenure,
  Balance:         row.Balance        ?? row.balance,
  NumOfProducts:   row.NumOfProducts  ?? row.numofproducts,
  IsActiveMember:  row.IsActiveMember ?? row.isactivemember,
  EstimatedSalary: row.EstimatedSalary?? row.estimatedsalary,
  Exited:          row.Exited         ?? row.exited,
  Geography:       row.Geography      ?? row.geography,
  Gender:          row.Gender         ?? row.gender,
  CustomerId:      row.CustomerId     ?? row.customerid,
  // Segment derived from Geography for display
  segment: row.Geography ?? row.geography ?? 'Unknown',
  country: row.Geography ?? row.geography ?? 'Unknown',
  createdAt: new Date().toISOString(),
}; 