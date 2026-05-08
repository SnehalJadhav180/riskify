const pool   = require('../db');
const { v4: uuidv4 } = require('uuid');
const { scoreCustomer }    = require('../services/riskEngine');
const { explainRisk, suggestActions } = require('../services/aiService');

// ── helpers ──────────────────────────────────────────────────────
function parseCSVBuffer(buffer) {
  const text  = buffer.toString('utf-8');
  const lines = text.trim().split('\n');
  if (lines.length < 2) throw new Error('CSV must have header + at least one row');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const values = line.split(',').map(v => v.trim());
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']));
  });
}

// ── controllers ──────────────────────────────────────────────────
exports.list = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, rs.score, rs.level, rs.scored_at
      FROM customers c
      LEFT JOIN LATERAL (
        SELECT score, level, scored_at FROM risk_scores
        WHERE customer_id = c.id ORDER BY scored_at DESC LIMIT 1
      ) rs ON true
      WHERE c.user_id = $1
      ORDER BY c.created_at DESC
    `, [req.user.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const { name, email, segment, country, account_age_days } = req.body;
    const id = uuidv4();
    const result = await pool.query(
      'INSERT INTO customers(id,user_id,name,email,segment,country,account_age_days) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [id, req.user.id, name, email, segment || 'SMB', country || 'US', parseInt(account_age_days) || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.get = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await pool.query(
      'SELECT * FROM customers WHERE id=$1 AND user_id=$2', [id, req.user.id]
    );
    if (!customer.rows.length) return res.status(404).json({ error: 'Not found' });

    const [txns, scores, alerts] = await Promise.all([
      pool.query('SELECT * FROM transactions WHERE customer_id=$1 ORDER BY created_at DESC LIMIT 100', [id]),
      pool.query('SELECT * FROM risk_scores WHERE customer_id=$1 ORDER BY scored_at DESC LIMIT 10', [id]),
      pool.query('SELECT * FROM alerts WHERE customer_id=$1 ORDER BY created_at DESC', [id]),
    ]);

    res.json({
      ...customer.rows[0],
      transactions: txns.rows,
      riskHistory:  scores.rows,
      alerts:       alerts.rows,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.bulkImport = async (req, res) => {
  try {
    const axios = require('axios');
    const { customers } = req.body;
    if (!Array.isArray(customers) || !customers.length) {
      return res.status(400).json({ error: 'customers array required' });
    }

    let imported = 0;
    for (const c of customers) {
      let prediction;
      try {
        const mlRes = await axios.post('http://127.0.0.1:8000/predict', {
          failed_payments:    Number(c.failed_payments    || 0),
          chargebacks:        Number(c.chargebacks        || 0),
          transaction_amount: Number(c.transaction_amount || 0),
          login_attempts:     Number(c.login_attempts     || 0),
          account_age_days:   Number(c.account_age_days   || 365),
          country:            c.country || 'US',
          email:              c.email   || ''
        });
        prediction = mlRes.data;
      } catch (mlErr) {
        console.error('ML failed:', mlErr.message);
        continue;
      }

      const normalizedLevel = String(prediction.risk_level).replace('Risk', '').trim();
      const id = uuidv4();

      const r = await pool.query(
        `INSERT INTO customers(id,user_id,name,email,segment,country,account_age_days)
         VALUES($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT DO NOTHING RETURNING id`,
        [id, req.user.id, c.name || 'Unknown', c.email || '', c.segment || 'SMB', c.country || 'US', parseInt(c.account_age_days) || 0]
      );

      if (r.rows[0]) {
        await pool.query(
          `INSERT INTO risk_scores(id, customer_id, score, level, factors, scored_at)
           VALUES($1,$2,$3,$4,$5,NOW())`,
          [uuidv4(), id, prediction.risk_score, normalizedLevel, JSON.stringify({ confidence: prediction.confidence })]
        );
        imported++;
      }
    }

    res.json({ imported });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.uploadCSV = async (req, res) => {
  try {
    const axios = require('axios');

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const rows = parseCSVBuffer(req.file.buffer);
    let imported = 0;

    for (const r of rows) {
      let prediction;

      try {
        const mlRes = await axios.post('http://127.0.0.1:8000/predict', {
          failed_payments:    Number(r.failed_payments    || 0),
          chargebacks:        Number(r.chargebacks        || 0),
          transaction_amount: Number(r.transaction_amount || 0),
          login_attempts:     Number(r.login_attempts     || 0),
          account_age_days:   Number(r.account_age_days   || 365),
          country:            r.country || 'US',
          email:              r.email   || ''
        });
        prediction = mlRes.data;
      } catch (mlErr) {
        console.error('ML call failed for row:', r, mlErr.message);
        continue; // skip row, don't import with wrong data
      }

      console.log('ML RESPONSE:', prediction);

      // Normalize level — strip spaces just in case
      const riskLevel = String(prediction.risk_level).replace(/\s+/g, '');
      // "HighRisk"→"High", "High"→"High", "MediumRisk"→"Medium", "Low"→"Low"
      const normalizedLevel = riskLevel.replace('Risk', '');

      const customerId = uuidv4();

      await pool.query(
        `INSERT INTO customers(id, user_id, name, email, segment, country, account_age_days)
         VALUES($1,$2,$3,$4,$5,$6,$7)`,
        [
          customerId,
          req.user.id,
          r.name    || 'Unknown',
          r.email   || '',
          r.segment || 'SMB',
          r.country || 'US',
          Number(r.account_age_days || 0)
        ]
      );

      await pool.query(
        `INSERT INTO risk_scores(id, customer_id, score, level, factors, scored_at)
         VALUES($1,$2,$3,$4,$5,NOW())`,
        [
          uuidv4(),
          customerId,
          prediction.risk_score,
          normalizedLevel,
          JSON.stringify({ confidence: prediction.confidence })
        ]
      );

      imported++;
    }

    return res.json({ success: true, imported });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};