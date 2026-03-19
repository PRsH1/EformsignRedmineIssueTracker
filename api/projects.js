const fetch = require('node-fetch');

const REDMINE_URL = process.env.REDMINE_URL;
const API_KEY = process.env.REDMINE_API_KEY;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const response = await fetch(`${REDMINE_URL}/projects.json?limit=100`, {
      headers: { 'X-Redmine-API-Key': API_KEY }
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Redmine API 요청 실패' });
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
