const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function explainRisk({ customerName, score, level, factors }) {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_key_here') {
    // Fallback without OpenAI
    const topFactor = factors[0];
    return topFactor
      ? `${customerName} has a ${level} risk score of ${score}/100 primarily due to: ${topFactor.label}. ${factors.length > 1 ? `Additional factors: ${factors.slice(1).map(f => f.label).join(', ')}.` : ''}`
      : `${customerName} has a ${level} risk score of ${score}/100 with no significant risk factors detected.`;
  }

  const factorList = factors.map(f => `- ${f.label} (weight: ${f.weight})`).join('\n');
  const prompt = `You are a risk analyst. Explain in 2 sentences why customer "${customerName}" has a ${level} risk score of ${score}/100.
Risk factors detected:
${factorList || 'None'}
Be specific, professional, and actionable.`;

  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 150,
  });

  return res.choices[0].message.content;
}

async function suggestActions(riskData) {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_key_here') {
    const actions = [];
    if (riskData.score >= 75) {
      actions.push('Freeze account pending manual review');
      actions.push('Notify compliance team immediately');
      actions.push('Request identity re-verification');
    } else if (riskData.score >= 40) {
      actions.push('Enable enhanced transaction monitoring');
      actions.push('Send verification email');
      actions.push('Flag for weekly review');
    } else {
      actions.push('Continue standard monitoring');
      actions.push('No immediate action required');
    }
    return actions;
  }

  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{
      role: 'user',
      content: `Risk level: ${riskData.level}, Score: ${riskData.score}, Factors: ${riskData.factors.map(f=>f.label).join(', ')}. Give 3 specific remediation actions as a JSON array of strings.`
    }],
    max_tokens: 200,
    response_format: { type: 'json_object' },
  });

  try {
    const parsed = JSON.parse(res.choices[0].message.content);
    return parsed.actions || [];
  } catch { return []; }
}

module.exports = { explainRisk, suggestActions };