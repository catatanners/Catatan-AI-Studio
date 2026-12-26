/**
 * Vercel Serverless Function: /api/gemini
 * Format CommonJS (module.exports) agar 100% kompatibel di Vercel tanpa perlu package.json
 */
async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Gunakan POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY belum dipasang di Environment Variables Vercel.'
    });
  }

  try {
    let body = req.body || {};
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Format JSON request tidak valid.' });
      }
    }

    const { model, payload } = body;

    if (!model || !payload) {
      return res.status(400).json({ error: 'Parameter model dan payload wajib diisi.' });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;

    const googleRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const rawText = await googleRes.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      data = { error: rawText || 'Respon tidak valid dari Google API' };
    }

    if (!googleRes.ok) {
      return res.status(googleRes.status).json(data);
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}

module.exports = handler;
module.exports.config = {
  maxDuration: 60
};