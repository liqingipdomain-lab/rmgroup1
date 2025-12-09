const express = require('express');
const fs = require('fs');
const fsp = require('fs/promises');
const crypto = require('crypto');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const LOG_FILES = [
  { id: '43.128.81.191_19410', label: '43.128.81.191:19410', path: '/www/wwwlogs/43.128.81.191_19410.log' },
  { id: '43.128.81.191_19420', label: '43.128.81.191:19420', path: '/www/wwwlogs/43.128.81.191_19420.log' },
  { id: '43.128.81.191_19430', label: '43.128.81.191:19430', path: '/www/wwwlogs/43.128.81.191_19430.log' },
  { id: '43.128.81.191_19450', label: '43.128.81.191:19450', path: '/www/wwwlogs/43.128.81.191_19450.log' },
  { id: '43.128.81.191_19490', label: '43.128.81.191:19490', path: '/www/wwwlogs/43.128.81.191_19490.log' },
  { id: '43.128.81.191_19500', label: '43.128.81.191:19500', path: '/www/wwwlogs/43.128.81.191_19500.log' },
  { id: '43.128.81.191_19510', label: '43.128.81.191:19510', path: '/www/wwwlogs/43.128.81.191_19510.log' },
  { id: '43.128.81.191_19520', label: '43.128.81.191:19520', path: '/www/wwwlogs/43.128.81.191_19520.log' },
  { id: '43.128.81.191_19530', label: '43.128.81.191:19530', path: '/www/wwwlogs/43.128.81.191_19530.log' },
  { id: '43.128.81.191_19540', label: '43.128.81.191:19540', path: '/www/wwwlogs/43.128.81.191_19540.log' },
  { id: '43.128.81.191_19550', label: '43.128.81.191:19550', path: '/www/wwwlogs/43.128.81.191_19550.log' },
  { id: '43.128.81.191_19560', label: '43.128.81.191:19560', path: '/www/wwwlogs/43.128.81.191_19560.log' },
  { id: '43.128.81.191_19600', label: '43.128.81.191:19600', path: '/www/wwwlogs/43.128.81.191_19600.log' },
  { id: '43.128.81.191_19590', label: '43.128.81.191:19590', path: '/www/wwwlogs/43.128.81.191_19590.log' },
  { id: '43.128.81.191_19570', label: '43.128.81.191:19570', path: '/www/wwwlogs/43.128.81.191_19570.log' }
];

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/logs', (req, res) => {
  res.json({ logs: LOG_FILES });
});

app.get('/api/log', async (req, res) => {
  try {
    const fileId = String(req.query.file || '').trim() || LOG_FILES[0].id;
    const fileInfo = LOG_FILES.find(f => f.id === fileId) || LOG_FILES[0];
    await fsp.access(fileInfo.path, fs.constants.R_OK);
    const content = await readLogFile(fileInfo.path);
    const hash = crypto.createHash('md5').update(content).digest('hex');
    res.json({ content, hash, file: fileInfo });
  } catch (error) {
    if (error.code === 'ENOENT') return res.status(404).json({ error: '日志文件不存在' });
    if (error.code === 'EACCES') return res.status(403).json({ error: '权限不足，无法读取日志文件' });
    res.status(500).json({ error: `服务器错误: ${error.message}` });
  }
});

async function readLogFile(filePath, chunkSize = 1024 * 1024) {
  const stream = fs.createReadStream(filePath, { highWaterMark: chunkSize });
  let content = '';
  return new Promise((resolve, reject) => {
    stream.on('data', chunk => (content += chunk.toString('utf8')));
    stream.on('end', () => resolve(content));
    stream.on('error', reject);
  });
}

app.listen(PORT, () => {
  console.log(`✅ 日志代理服务器已启动：http://localhost:${PORT}`);
  console.log(`📄 可选日志文件：`);
  for (const f of LOG_FILES) {
    console.log(` - [${f.id}] ${f.path}`);
  }
});
