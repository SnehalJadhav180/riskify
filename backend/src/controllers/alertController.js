const pool = require('../db');

exports.list = async (req, res) => {
  try {
    const { status, level } = req.query;
    let query = `
      SELECT a.*, c.name as customer_name, c.segment
      FROM alerts a JOIN customers c ON c.id = a.customer_id
      WHERE a.user_id = $1
    `;
    const params = [req.user.id];
    if (status) { query += ` AND a.status = $${params.length+1}`; params.push(status); }
    if (level) { query += ` AND a.risk_level = $${params.length+1}`; params.push(level); }
    query += ' ORDER BY a.created_at DESC LIMIT 100';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.resolve = async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE alerts SET status='resolved' WHERE id=$1 AND user_id=$2 RETURNING *",
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};