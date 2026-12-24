module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { provider, apiKey, model, endpoint, messages, systemPrompt } = body;
    if (!apiKey || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Missing apiKey or messages.' });
    }

    if (provider === 'gemini') {
      const targetModel = model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 1500 },
        }),
      });
      const json = await resp.json();
      if (!resp.ok) return res.status(resp.status).json({ error: json?.error?.message || 'Gemini error' });
      const reply = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
      return res.status(200).json({ reply });
    }

    let apiUrl = 'https://api.openai.com/v1/chat/completions';
    if (provider === 'openrouter') apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
    if (provider === 'groq') apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
    if (provider === 'custom' && endpoint) apiUrl = endpoint;

    const formatted = [];
    if (systemPrompt) formatted.push({ role: 'system', content: systemPrompt });
    for (const m of messages) {
      formatted.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') });
    }

    const resp = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: model || (provider === 'openrouter' ? 'openai/gpt-4o-mini' : provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini'),
        messages: formatted,
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });
    const json = await resp.json();
    if (!resp.ok) return res.status(resp.status).json({ error: json?.error?.message || 'LLM API error' });
    return res.status(200).json({ reply: json?.choices?.[0]?.message?.content || '' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
