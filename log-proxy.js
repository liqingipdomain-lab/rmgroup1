const express = require('express');
const fs = require('fs');
const fsp = require('fs/promises');
const crypto = require('crypto');
const cors = require('cors');
const path = require('path');
const https = require('https');
const http = require('http');
const net = require('net');
const dns = require('dns');
const { execFile } = require('child_process');
const dnsp = dns.promises;

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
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
  { id: '43.128.81.191_19570', label: '43.128.81.191:19570', path: '/www/wwwlogs/43.128.81.191_19570.log' },
  { id: '16.176.140.21_16', label: '16.176.140.21:16', path: '/www/wwwlogs/16.176.140.21_16.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_10', label: '16.176.140.21:10', path: '/www/wwwlogs/16.176.140.21_10.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_12', label: '16.176.140.21:12', path: '/www/wwwlogs/16.176.140.21_12.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_2', label: '16.176.140.21:2', path: '/www/wwwlogs/16.176.140.21_2.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_6', label: '16.176.140.21:6', path: '/www/wwwlogs/16.176.140.21_6.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_8', label: '16.176.140.21:8', path: '/www/wwwlogs/16.176.140.21_8.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19390', label: '16.176.140.21:19390', path: '/www/wwwlogs/16.176.140.21_19390.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19400', label: '16.176.140.21:19400', path: '/www/wwwlogs/16.176.140.21_19400.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19410', label: '16.176.140.21:19410', path: '/www/wwwlogs/16.176.140.21_19410.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19420', label: '16.176.140.21:19420', path: '/www/wwwlogs/16.176.140.21_19420.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19430', label: '16.176.140.21:19430', path: '/www/wwwlogs/16.176.140.21_19430.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19440', label: '16.176.140.21:19440', path: '/www/wwwlogs/16.176.140.21_19440.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19450', label: '16.176.140.21:19450', path: '/www/wwwlogs/16.176.140.21_19450.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19460', label: '16.176.140.21:19460', path: '/www/wwwlogs/16.176.140.21_19460.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19470', label: '16.176.140.21:19470', path: '/www/wwwlogs/16.176.140.21_19470.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19480', label: '16.176.140.21:19480', path: '/www/wwwlogs/16.176.140.21_19480.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19490', label: '16.176.140.21:19490', path: '/www/wwwlogs/16.176.140.21_19490.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19500', label: '16.176.140.21:19500', path: '/www/wwwlogs/16.176.140.21_19500.log', remote: { host: '16.176.140.21' } },
  { id: '16.176.140.21_19510', label: '16.176.140.21:19510', path: '/www/wwwlogs/16.176.140.21_19510.log', remote: { host: '16.176.140.21' } }
];

app.use(cors());
app.use(express.static(path.join(__dirname, 'client', 'dist')));
app.use(express.json());

app.get('/api/logs', (req, res) => {
  res.json({ logs: LOG_FILES });
});

app.get('/api/log', async (req, res) => {
  try {
    const fileId = String(req.query.file || '').trim() || LOG_FILES[0].id;
    const fileInfo = LOG_FILES.find(f => f.id === fileId) || LOG_FILES[0];
    if (fileInfo.remote && fileInfo.remote.host) {
      const mirrorDir = String(process.env.SYNC_MIRROR_DIR || '').trim();
      if (mirrorDir) {
        try {
          const mirrorPath = path.join(mirrorDir, path.basename(fileInfo.path));
          await fsp.access(mirrorPath, fs.constants.R_OK);
          const data = await getLogData(mirrorPath, fileInfo);
          return res.json({ content: data.content, hash: data.hash, file: { ...fileInfo, path: mirrorPath } });
        } catch (_) {}
      }
      try {
        const user = String(process.env.REMOTE_LOG_USER || 'root');
        const data = await getRemoteLogData(fileInfo, user);
        return res.json({ content: data.content, hash: data.hash, file: { ...fileInfo, path: fileInfo.path } });
      } catch (err) {
        return res.status(502).json({ error: `远程读取失败: ${err.message}` });
      }
    }
    let readPath = fileInfo.path;
    try {
      await fsp.access(readPath, fs.constants.R_OK);
    } catch (err) {
      const alt = path.join(__dirname, `${fileInfo.id}.log`);
      try {
        await fsp.access(alt, fs.constants.R_OK);
        readPath = alt;
      } catch (err2) {
        if (err.code === 'ENOENT' || err2.code === 'ENOENT') return res.status(404).json({ error: '日志文件不存在' });
        if (err.code === 'EACCES' || err2.code === 'EACCES') return res.status(403).json({ error: '权限不足，无法读取日志文件' });
        throw err;
      }
    }
    const data = await getLogData(readPath, fileInfo);
    res.json({ content: data.content, hash: data.hash, file: { ...fileInfo, path: readPath } });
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

const ISP_CACHE = new Map();
const ISP_CACHE_TTL_OK = 24 * 60 * 60 * 1000;
const ISP_CACHE_TTL_FAIL = 5 * 60 * 1000;
const ISP_STORE_PATH = path.join(__dirname, 'isp-cache.json');
let ISP_STORE = {};
try {
  if (fs.existsSync(ISP_STORE_PATH)) {
    ISP_STORE = JSON.parse(fs.readFileSync(ISP_STORE_PATH, 'utf8') || '{}');
  }
} catch (e) {
  ISP_STORE = {};
}
function saveIspStore() {
  try {
    fs.writeFileSync(ISP_STORE_PATH, JSON.stringify(ISP_STORE), 'utf8');
  } catch (e) {}
}
let EXT_IN_FLIGHT = 0;
const EXT_CONCURRENCY = 4;
const EXT_QUEUE = [];

function schedule(task){
  return new Promise((resolve, reject)=>{
    const run = ()=>{
      EXT_IN_FLIGHT++;
      Promise.resolve().then(task).then(resolve).catch(reject).finally(()=>{
        EXT_IN_FLIGHT--;
        const next = EXT_QUEUE.shift();
        if (next) next();
      });
    };
    if (EXT_IN_FLIGHT < EXT_CONCURRENCY) run(); else EXT_QUEUE.push(run);
  });
}

function fetchJson(url, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(url);
      const lib = u.protocol === 'https:' ? https : http;
      const options = {
        hostname: u.hostname,
        path: u.pathname + (u.search || ''),
        method: 'GET',
        headers: {
          'User-Agent': 'click-isp/1.0',
          'Accept': 'application/rdap+json, application/json',
          'Accept-Language': 'en,zh-CN;q=0.8'
        }
      };
      const req = lib.request(options, (resp) => {
        if (resp.statusCode < 200 || resp.statusCode >= 300) {
          resp.resume();
          return reject(new Error(`HTTP ${resp.statusCode}`));
        }
        let data = '';
        resp.on('data', chunk => data += chunk.toString('utf8'));
        resp.on('end', () => {
          try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
        });
      });
      req.on('error', reject);
      req.setTimeout(timeoutMs, () => { try { req.destroy(); } catch(e){}; reject(new Error('timeout')); });
      req.end();
    } catch (err) { reject(err); }
  });
}

function normalizeIspName(name){
  if(!name) return '';
  return String(name).replace(/\s+/g,' ').trim();
}

function canonicalizeIspName(name){
  const n = String(name||'').trim();
  const up = n.toUpperCase();
  const map = [
    { kw: 'GOGL', v: 'Google LLC' },
    { kw: 'GOOGLE LLC', v: 'Google LLC' },
    { kw: 'CMNET', v: 'CMNET' },
    { kw: 'CHINANET', v: 'CHINANET' },
    { kw: 'UNICOM', v: 'UNICOM' },
    { kw: 'CNCGROUP', v: 'UNICOM' },
    { kw: 'TELEKOM MALAYSIA', v: 'TELEKOM MALAYSIA' },
    { kw: 'TMNET', v: 'TMNET' }
  ];
  const hit = map.find(m => up.includes(m.kw));
  return hit ? hit.v : n;
}

function extractNameFromRdap(d){
  if (!d || typeof d !== 'object') return '';
  const candidates = [];
  if (d.name && typeof d.name === 'string') candidates.push(d.name);
  if (Array.isArray(d.entities)){
    for (const ent of d.entities){
      const va = ent && ent.vcardArray && ent.vcardArray[1];
      if (Array.isArray(va)){
        const fn = va.find(p => Array.isArray(p) && p[0] === 'fn');
        const val = fn && fn[3];
        if (val) candidates.push(val);
      }
    }
  }
  const cleaned = candidates.map(normalizeIspName).filter(Boolean);
  const bad = ['abuse','noc','contact','email'];
  const prioritized = cleaned.find(n => !bad.some(b => n.toLowerCase().includes(b))) || cleaned[0] || '';
  return prioritized;
}

async function getIspName(ip) {
  const now = Date.now();
  const cached = ISP_CACHE.get(ip);
  if (cached) {
    const ttl = (cached.v && cached.v !== '公共网络') ? ISP_CACHE_TTL_OK : ISP_CACHE_TTL_FAIL;
    if ((now - cached.ts) < ttl) return cached.v;
  }
  if (!ip || ip === '-' || ip === '0.0.0.0') { ISP_CACHE.set(ip, { v: '', ts: now }); return ''; }
  const stored = ISP_STORE[ip];
  if (stored && stored !== '公共网络') { const v = canonicalizeIspName(normalizeIspName(stored)); ISP_CACHE.set(ip, { v, ts: now }); return v; }
  const cls = classifyIp(ip);
  if (cls) { ISP_CACHE.set(ip, { v: cls, ts: now }); return cls; }
  const sources = [
    `https://rdap.org/ip/${encodeURIComponent(ip)}`,
    `https://rdap.arin.net/registry/ip/${encodeURIComponent(ip)}`,
    `https://rdap.db.ripe.net/ip/${encodeURIComponent(ip)}`,
    `https://rdap.apnic.net/ip/${encodeURIComponent(ip)}`,
    `https://rdap.lacnic.net/rdap/ip/${encodeURIComponent(ip)}`,
    `https://rdap.afrinic.net/rdap/ip/${encodeURIComponent(ip)}`
  ];
  try {
    const tasks = sources.map(src => schedule(()=>fetchJson(src, 6000)).then(d => extractNameFromRdap(d)).catch(()=>''));
    const results = await Promise.allSettled(tasks);
    const val = canonicalizeIspName(normalizeIspName(results.map(r => r.status==='fulfilled' ? r.value : '').find(Boolean) || ''));
    ISP_CACHE.set(ip, { v: val, ts: now });
    if (val) { ISP_STORE[ip] = val; saveIspStore(); }
    if (val) return val;
  } catch (e) {
    ISP_CACHE.set(ip, { v: '', ts: now });
  }

  try {
    const refer = await schedule(()=>queryIanaRefer(ip, 5000)).catch(()=>null);
    const servers = [refer].filter(Boolean).concat([
      'whois.arin.net','whois.ripe.net','whois.apnic.net','whois.lacnic.net','whois.afrinic.net','whois.cnnic.cn'
    ]);
    const tasks2 = servers.map(s => schedule(()=>fetchWhois(s, ip, 7000)).then(t => parseWhoisName(t)).catch(()=>''));
    const results2 = await Promise.allSettled(tasks2);
    const val2 = canonicalizeIspName(normalizeIspName(results2.map(r => r.status==='fulfilled' ? r.value : '').find(Boolean) || ''));
    ISP_CACHE.set(ip, { v: val2, ts: now });
    if (val2) { ISP_STORE[ip] = val2; saveIspStore(); }
    if (val2) return val2;
  } catch (e) {
    ISP_CACHE.set(ip, { v: '', ts: now });
  }

  // PTR反向解析作为进一步线索
  try {
    const ptrName = await schedule(()=>reversePtrProvider(ip, 2500)).catch(()=>'');
    const valPtr = canonicalizeIspName(normalizeIspName(ptrName || ''));
    if (valPtr) {
      ISP_CACHE.set(ip, { v: valPtr, ts: now });
      ISP_STORE[ip] = valPtr; saveIspStore();
      return valPtr;
    }
  } catch (_) {}

  // 公开API作为兜底
  try {
    const ext2 = [
      { url: `https://ip-api.com/json/${encodeURIComponent(ip)}?fields=isp,org,status,message`, pick: extractNameFromIpApi },
      { url: `https://ipwhois.app/json/${encodeURIComponent(ip)}`, pick: extractNameFromIpWhois },
      { url: `https://ipinfo.io/${encodeURIComponent(ip)}/json`, pick: extractNameFromIpInfo }
    ];
    const tasks3 = ext2.map(s => schedule(()=>fetchJson(s.url, 6000)).then(d => s.pick(d)).catch(()=>''));
    const res3 = await Promise.allSettled(tasks3);
    const val3 = canonicalizeIspName(normalizeIspName(res3.map(r => r.status==='fulfilled' ? r.value : '').find(Boolean) || ''));
    if (val3) {
      ISP_CACHE.set(ip, { v: val3, ts: now });
      ISP_STORE[ip] = val3; saveIspStore();
      return val3;
    }
  } catch (_) {}

  // 最终兜底：不返回空，避免前端出现“未知运营商”
  const fallback = '公共网络';
  ISP_CACHE.set(ip, { v: fallback, ts: now });
  return fallback;
}

function fetchWhois(host, query, timeoutMs = 6000){
  return new Promise((resolve, reject)=>{
    const socket = new net.Socket();
    let data = '';
    let done = false;
    const onError = (e)=>{ if(done) return; done=true; try{socket.destroy();}catch(_){}; reject(e); };
    socket.connect(43, host, ()=>{
      socket.write(query + "\r\n");
    });
    socket.setTimeout(timeoutMs, ()=> onError(new Error('timeout')));
    socket.on('data', chunk => { data += chunk.toString('utf8'); });
    socket.on('end', ()=>{ if(done) return; done=true; resolve(data); });
    socket.on('error', onError);
  });
}

function queryIanaRefer(ip, timeoutMs=4000){
  return fetchWhois('whois.iana.org', ip, timeoutMs).then(text=>{
    const m = text.split(/\r?\n/).find(l=>/^refer:\s*/i.test(l));
    if (!m) return null;
    const v = m.split(':')[1]||'';
    return v.trim()||null;
  });
}

function parseWhoisName(text){
  if (!text) return '';
  const lines = text.split(/\r?\n/);
  const keys = ['OrgName','org-name','organisation','owner','descr','org','netname','as-name'];
  const bad = ['abuse','noc','contact','email','hostmaster','helpdesk'];
  const found = [];
  for (const l of lines){
    const idx = l.indexOf(':');
    if (idx === -1) continue;
    const k = l.slice(0, idx).trim();
    const v = l.slice(idx+1).trim();
    if (!v) continue;
    if (keys.some(x=>x.toLowerCase()===k.toLowerCase())) found.push({k,v});
  }
  const cleaned = found.map(o=>({k:o.k, v: normalizeIspName(o.v)})).filter(o=>o.v);
  const pri = ['OrgName','org-name','organisation','owner','descr','org','netname','as-name'];
  for (const p of pri){
    const hit = cleaned.find(o => o.k.toLowerCase()===p.toLowerCase() && !bad.some(b => o.v.toLowerCase().includes(b)));
    if (hit) return canonicalizeIspName(hit.v);
  }
  return canonicalizeIspName((cleaned[0] && cleaned[0].v) || '');
}

function promiseWithTimeout(p, ms){
  return new Promise((resolve, reject)=>{
    let done=false; const t=setTimeout(()=>{ if(done) return; done=true; reject(new Error('timeout')); }, ms);
    p.then(v=>{ if(done) return; done=true; clearTimeout(t); resolve(v); }).catch(e=>{ if(done) return; done=true; clearTimeout(t); reject(e); });
  });
}

async function reversePtrProvider(ip, timeoutMs=2500){
  try{
    const names = await promiseWithTimeout(dnsp.reverse(ip), timeoutMs).catch(()=>[]);
    const name = Array.isArray(names) ? (names[0]||'') : '';
    const upper = String(name||'').toUpperCase();
    const patterns = [
      {kw:'AMAZONAWS.COM', v:'Amazon.com, Inc.'},
      {kw:'CLOUDFRONT.NET', v:'Amazon.com, Inc.'},
      {kw:'GOOGLEUSERCONTENT.COM', v:'Google LLC'},
      {kw:'GOOGLEDOMAINS.COM', v:'Google LLC'},
      {kw:'1E100.NET', v:'Google LLC'},
      {kw:'MICROSOFT.COM', v:'Microsoft Corporation'},
      {kw:'AZURE', v:'Microsoft Azure'},
      {kw:'HE.NET', v:'Hurricane Electric LLC'},
      {kw:'DIGITALOCEAN.COM', v:'DigitalOcean, LLC'},
      {kw:'VULTR', v:'Vultr Holdings, LLC'},
      {kw:'LINODE.COM', v:'Linode, LLC'},
      {kw:'OVH.NET', v:'OVH SAS'},
      {kw:'CONTABO', v:'Contabo GmbH'},
      {kw:'AKAMAI', v:'Akamai Technologies, Inc.'},
      {kw:'FASTLY', v:'Fastly, Inc.'},
      {kw:'LEASEWEB', v:'Leaseweb'},
      {kw:'CLOUDFLARE', v:'Cloudflare, Inc.'},
      {kw:'ALIBABA', v:'Alibaba Cloud'},
      {kw:'ALIYUN', v:'Alibaba Cloud'},
      {kw:'TENCENT', v:'Tencent Cloud'}
    ];
    const match = patterns.find(p=>upper.includes(p.kw));
    return match ? match.v : '';
  }catch(_){return ''}
}

function extractNameFromIpApi(d){
  try{
    if(!d || (d.status && d.status!=='success')) return '';
    return normalizeIspName(d.isp || d.org || '');
  }catch(_){return ''}
}

function extractNameFromIpWhois(d){
  try{
    if(!d) return '';
    return normalizeIspName(d.isp || d.org || (d.connection&&d.connection.isp) || '');
  }catch(_){return ''}
}

function extractNameFromIpInfo(d){
  try{
    if(!d) return '';
    const org = String(d.org||'').replace(/^AS\d+\s*/,'');
    return normalizeIspName(org);
  }catch(_){return ''}
}

app.get('/api/isp', async (req, res) => {
  try {
    const ip = String(req.query.ip || '').trim();
    if (!ip) return res.status(400).json({ error: '缺少ip参数' });
    const name = await getIspName(ip);
    const upper = String(name||'').toUpperCase();
    const matchedRule = ISP_RULES.find(r => upper.includes(String(r||'').toUpperCase()));
    res.json({ ip, isp: name || '公共网络', matchedRule: matchedRule || '' });
  } catch (e) {
    res.status(500).json({ error: `查询失败: ${e.message}` });
  }
});

app.get('/api/isp-rules', (req, res) => {
  res.json({ rules: ISP_RULES });
});

app.post('/api/isp-rules', (req, res) => {
  try {
    const name = normalizeIspName(String((req.body||{}).name||''));
    if (!name) return res.status(400).json({ error: '缺少名称' });
    const exists = ISP_RULES.find(r => r.toLowerCase() === name.toLowerCase());
    if (!exists) { ISP_RULES.push(name); saveIspRules(); }
    res.json({ ok: true, rules: ISP_RULES });
  } catch (e) {
    res.status(500).json({ error: `保存失败: ${e.message}` });
  }
});

// SPA Fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`✅ 日志代理服务器已启动：http://${HOST}:${PORT}`);
  console.log(`📄 可选日志文件：`);
  for (const f of LOG_FILES) {
    console.log(` - [${f.id}] ${f.path}`);
  }
});
function classifyIp(ip){
  try{
    const p = ip.split('.').map(x=>parseInt(x,10));
    if (p.length!==4 || p.some(x=>isNaN(x)||x<0||x>255)) return '';
    if (p[0]===10) return '私有地址';
    if (p[0]===172 && p[1]>=16 && p[1]<=31) return '私有地址';
    if (p[0]===192 && p[1]===168) return '私有地址';
    if (p[0]===127) return '本地回环';
    if (p[0]===169 && p[1]===254) return '链路本地';
    if (p[0]===0) return '保留地址';
    return '';
  }catch(_){return ''}
}
const ISP_RULES_PATH = path.join(__dirname, 'isp-rules.json');
let ISP_RULES = [];
try {
  if (fs.existsSync(ISP_RULES_PATH)) {
    ISP_RULES = JSON.parse(fs.readFileSync(ISP_RULES_PATH, 'utf8') || '[]');
  }
} catch (e) {
  ISP_RULES = [];
}
function saveIspRules() {
  try {
    fs.writeFileSync(ISP_RULES_PATH, JSON.stringify(ISP_RULES), 'utf8');
  } catch (e) {}
}
const LOG_MEM_CACHE = new Map();
const LOG_PENDING = new Map();
const MAX_CACHE_BYTES = 50 * 1024 * 1024;
async function getLogData(readPath, fileInfo){
  const st = await fsp.stat(readPath);
  const ent = LOG_MEM_CACHE.get(readPath);
  if (ent && ent.mtimeMs === st.mtimeMs && ent.size === st.size) return ent;
  if (LOG_PENDING.has(readPath)) return await LOG_PENDING.get(readPath);
  const p = (async()=>{
    const content = await readLogFile(readPath);
    const hash = crypto.createHash('md5').update(content).digest('hex');
    const obj = { content, hash, mtimeMs: st.mtimeMs, size: st.size };
    LOG_PENDING.delete(readPath);
    if (st.size <= MAX_CACHE_BYTES) LOG_MEM_CACHE.set(readPath, obj);
    return obj;
  })();
  LOG_PENDING.set(readPath, p);
  return await p;
}

async function readRemoteFileSSH(host, filePath, user){
  return new Promise((resolve, reject)=>{
    const args = ['-o','BatchMode=yes','-o','ConnectTimeout=6', `${user}@${host}`, 'cat', filePath];
    execFile('ssh', args, { maxBuffer: 50 * 1024 * 1024 }, (err, stdout)=>{
      if (err) return reject(err);
      resolve(stdout.toString('utf8'));
    });
  });
}

async function getRemoteLogData(fileInfo, user){
  const content = await readRemoteFileSSH(fileInfo.remote.host, fileInfo.path, user);
  const hash = crypto.createHash('md5').update(content).digest('hex');
  const obj = { content, hash, mtimeMs: Date.now(), size: Buffer.byteLength(content||'', 'utf8') };
  return obj;
}
