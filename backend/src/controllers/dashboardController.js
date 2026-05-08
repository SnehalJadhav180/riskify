const pool = require('../db');

exports.stats = async (req, res) => {
  try {
    const uid = req.user.id;

    const [totalCustomers, riskDist, monthlyTrend, segments, recentAlerts] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM customers WHERE user_id=$1', [uid]),
      pool.query(`
        SELECT rs.level, COUNT(*) as count
        FROM risk_scores rs JOIN customers c ON c.id = rs.customer_id
        WHERE c.user_id = $1
        AND rs.scored_at = (SELECT MAX(rs2.scored_at) FROM risk_scores rs2 WHERE rs2.customer_id = rs.customer_id)
        GROUP BY rs.level
      `, [uid]),
      pool.query(`
        SELECT TO_CHAR(scored_at, 'Mon') as month,
          SUM(CASE WHEN level='High' THEN 1 ELSE 0 END) as high,
          SUM(CASE WHEN level='Medium' THEN 1 ELSE 0 END) as medium,
          SUM(CASE WHEN level='Low' THEN 1 ELSE 0 END) as low
        FROM risk_scores rs JOIN customers c ON c.id = rs.customer_id
        WHERE c.user_id = $1 AND rs.scored_at >= NOW() - INTERVAL '8 months'
        GROUP BY TO_CHAR(scored_at, 'Mon'), DATE_TRUNC('month', scored_at)
        ORDER BY DATE_TRUNC('month', scored_at)
      `, [uid]),
      pool.query(`
        SELECT c.segment,
          COUNT(c.id) as count,
          COALESCE(AVG(rs.score), 0)::INTEGER as avg_risk
        FROM customers c
        LEFT JOIN LATERAL (
          SELECT score FROM risk_scores WHERE customer_id=c.id ORDER BY scored_at DESC LIMIT 1
        ) rs ON true
        WHERE c.user_id = $1
        GROUP BY c.segment
      `, [uid]),
      pool.query(`
        SELECT a.*, c.name as customer_name
        FROM alerts a JOIN customers c ON c.id = a.customer_id
        WHERE a.user_id = $1 AND a.status='active'
        ORDER BY a.created_at DESC LIMIT 5
      `, [uid]),
    ]);

    const distMap = { High: 0, Medium: 0, Low: 0 };
    riskDist.rows.forEach(r => { distMap[r.level] = parseInt(r.count); });
    const total = Object.values(distMap).reduce((a,b)=>a+b, 0) || 1;

    res.json({
      totalCustomers: parseInt(totalCustomers.rows[0].count),
      riskDistribution: [
        { name: 'Low Risk', value: Math.round(distMap.Low/total*100), color: '#00D924' },
        { name: 'Medium Risk', value: Math.round(distMap.Medium/total*100), color: '#FF7A00' },
        { name: 'High Risk', value: Math.round(distMap.High/total*100), color: '#DF1B41' },
      ],
      riskTrendData: monthlyTrend.rows,
      customerSegments: segments.rows.map(s => ({
        segment: s.segment,
        count: parseInt(s.count),
        avgRisk: s.avg_risk,
      })),
      recentAlerts: recentAlerts.rows.map(a => ({
        id: a.id,
        customer: a.customer_name,
        risk: a.risk_level,
        score: a.score,
        change: a.score_change > 0 ? `+${a.score_change}` : String(a.score_change),
        reason: a.reason,
      })),
      activeAlerts: recentAlerts.rows.length,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};