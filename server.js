require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// 정적 파일 서빙
app.use(express.static(path.join(__dirname, 'public')));

// API 라우트 등록
const projects = require('./api/projects');
const issues = require('./api/issues');
const timeEntries = require('./api/time-entries');

app.get('/api/projects', projects);
app.get('/api/issues', issues);
app.get('/api/time-entries', timeEntries);

app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
});
