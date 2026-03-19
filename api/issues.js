const fetch = require('node-fetch');

const REDMINE_URL = process.env.REDMINE_URL;
const API_KEY = process.env.REDMINE_API_KEY;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { project_id, status_id, assigned_to_id, limit = 25, offset = 0, sort } = req.query;

    const params = new URLSearchParams();
    if (project_id) params.append('project_id', project_id);
    if (status_id) params.append('status_id', status_id);
    if (assigned_to_id) params.append('assigned_to_id', assigned_to_id);
    if (sort) params.append('sort', sort);
    params.append('limit', limit);
    params.append('offset', offset);

    const response = await fetch(`${REDMINE_URL}/issues.json?${params}`, {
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
