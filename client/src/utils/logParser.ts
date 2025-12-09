import type { LogEntry, LogStats } from '@/types';

// Constants
export const REAL_BROWSER_KEYWORDS = [
  'Chrome', 'Safari', 'Firefox', 'Edge', 'Opera', 'Brave',
  'Mobile Safari', 'Android Browser', 'Chrome for Android',
  'Firefox for Android', 'Edge Mobile', 'Samsung Browser'
];

export const BOT_KEYWORDS = [
  'bot', 'crawler', 'spider', 'scraper', 'curl', 'wget',
  'python', 'java', 'node', 'axios', 'request', 'httpclient',
  'okhttp', 'go-http-client', 'php', 'ruby', 'perl',
  'headlesschrome', 'phantomjs', 'puppeteer', 'playwright', 'selenium',
  'lighthouse', 'pagespeed', 'uptimerobot', 'statuscake', 'monitor',
  'postman', 'insomnia',
  'bingbot', 'googlebot', 'yandexbot', 'baiduspider', 'sogou spider',
  '360spider', 'youdaobot', 'toutiabot', 'facebookexternalhit'
];

export const VALID_REFERER_KEYWORDS = [
  'http', 'https', 'www.', '.com', '.cn', '.net', '.org',
  'baidu.com', 'google.com', 'sogou.com', 'so.com', 'bing.com',
  'weixin.qq.com', 'qq.com', 'weibo.com', 'zhihu.com'
];

export const HIGH_FREQ_THRESHOLD = 50;
export const PER_MINUTE_THRESHOLD = 3;

export const HOSTING_KEYWORDS = ['DIGITALOCEAN','Digitalocean','DigitalOcean','AMAZON','AMAZON-02','Amazon.com','AWS','EC2','GOOGLE-CLOUD-PLATFORM','Google Cloud','Google LLC','MICROSOFT','Azure','HURRICANE ELECTRIC','Hurricane Electric','HETZNER','Hetzner','CONTABO','Contabo','OVH','OVHcloud','LINODE','Linode','VULTR','Vultr','AKAMAI','Akamai','Leaseweb','Scaleway','Tencent','Alibaba','Aliyun','Scloud'];
export const SUSPECT_KEYWORDS = ['ZENLAYER','Zenlayer','ONYPHE','ONYPHE SAS','Galeon','Alpha Strike','Detai Prosperous','Feo Prest','Alpha Strike Labs','Scloud Pte Ltd','PacketHub','Packethub','AROSSCLOUD','EZECOM'];
export const FORCE_BOT_KEYWORDS = ['DIGITALOCEAN-ASN','GOOGLE-CLOUD-PLATFORM','AMAZON-02','Scloud Pte Ltd','Google LLC','Amazon.com, Inc.','Hurricane Electric LLC','Shenzhen Tencent Computer Systems Company Limited','Contabo GmbH'];


export function parseUtcToBeijing(utcTimeStr: string): { date: string; time: string } {
  try {
    const parts = utcTimeStr.split(' ');
    const dt = parts[0];
    const tz = parts[1] || '+0000';
    const [dPart, monStr, rest] = dt.split('/');
    const year = rest.split(':')[0];
    const h = rest.split(':')[1];
    const mi = rest.split(':')[2];
    const s = rest.split(':')[3];
    const monthMap: Record<string, string> = {Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
    const month = monthMap[monStr];
    if (!month) throw new Error('bad month');
    const sign = tz[0] === '-' ? -1 : 1;
    const tzHours = parseInt(tz.slice(1,3),10) || 0;
    const tzMins = parseInt(tz.slice(3,5),10) || 0;
    const offsetMs = sign * (tzHours*60 + tzMins) * 60 * 1000;
    const base = Date.parse(`${year}-${month}-${dPart}T${h}:${mi}:${s}Z`);
    const utcMs = base - offsetMs;
    const local = new Date(utcMs);
    const y = local.getFullYear();
    const m = String(local.getMonth()+1).padStart(2,'0');
    const d = String(local.getDate()).padStart(2,'0');
    const hh = String(local.getHours()).padStart(2,'0');
    const mm = String(local.getMinutes()).padStart(2,'0');
    const ss = String(local.getSeconds()).padStart(2,'0');
    return { date: `${y}-${m}-${d}`, time: `${hh}:${mm}:${ss}` };
  } catch (error) {
    return { date: '--', time: '--' };
  }
}

export function isRealUserAgent(userAgent: string): boolean {
  if (!userAgent) return false;
  const lowerUA = userAgent.toLowerCase();
  
  for (const botKeyword of BOT_KEYWORDS) {
    if (lowerUA.includes(botKeyword.toLowerCase())) {
      return false;
    }
  }
  
  for (const browserKeyword of REAL_BROWSER_KEYWORDS) {
    if (userAgent.includes(browserKeyword)) {
      return true;
    }
  }
  
  return false;
}

export function isRefererReasonable(referer: string): boolean {
  if (!referer || referer === '-') return false;
  
  if (referer.includes('43.128.81.191') || referer.includes(window.location.hostname)) {
    return false;
  }
  
  for (const keyword of VALID_REFERER_KEYWORDS) {
    if (referer.includes(keyword)) {
      return true;
    }
  }
  
  return false;
}

export function parseLogContent(content: string, onProgress?: (pct: number) => void): LogEntry[] {
  const lines = content.trim().split('\n');
  const rawEntries: LogEntry[] = [];
  const logRegex = /^(\S+) \S+ \S+ \[([^\]]+)\] "GET \/ HTTP\/\d+\.\d+" 301 \d+ "([^"]*)" "([^"]*)"/i;
  const total = lines.length || 1;
  let processed = 0;
  const step = Math.max(1, Math.floor(total/50));

  lines.forEach((line) => {
    try {
      const match = line.match(logRegex);
      if (match) {
        const [, ip, utcTimeStr, referer, userAgent] = match;
        const dateObj = parseUtcToBeijing(utcTimeStr);
        const isRealBrowser = isRealUserAgent(userAgent);
        const isRefererValid = isRefererReasonable(referer);
        rawEntries.push({
          ip,
          date: dateObj.date,
          time: dateObj.time,
          datetime: `${dateObj.date} ${dateObj.time}`,
          isoDate: dateObj.date,
          referer: referer || '-',
          userAgent: userAgent || '-',
          isRealBrowser,
          isRefererValid,
          path: '/',
          // Init defaults
          isScan: false,
          isRealUser: false,
          isBot: false,
          isHosting: false,
          isSuspicious: false,
          isForceBot: false
        });
      }
    } catch (error) {
      // ignore
    }
    processed++;
    if (onProgress && (processed % step === 0)) {
      onProgress(Math.round(processed*100/total));
    }
  });

  if (onProgress) onProgress(100);

  // Dedup logic from original
  const dedupedMap = new Map<string, LogEntry>();
  rawEntries.forEach(item => {
    dedupedMap.set(`${item.ip}-${item.datetime.slice(0, 16)}`, item);
  });
  
  const entries = Array.from(dedupedMap.values()).reverse();
  
  // Frequency Analysis
  const ipCount: Record<string, number> = {};
  const minuteCount: Record<string, number> = {};
  
  entries.forEach(e => {
    ipCount[e.ip] = (ipCount[e.ip] || 0) + 1;
    const mKey = `${e.ip}-${e.datetime.slice(0, 16)}`;
    minuteCount[mKey] = (minuteCount[mKey] || 0) + 1;
  });

  const highfreqIps = new Set(Object.entries(ipCount).filter(([, c]) => c > HIGH_FREQ_THRESHOLD).map(([ip]) => ip));
  const scanMinuteKeys = new Set(Object.entries(minuteCount).filter(([, c]) => c > PER_MINUTE_THRESHOLD).map(([k]) => k));

  return entries.map(e => {
    const mKey = `${e.ip}-${e.datetime.slice(0, 16)}`;
    const isScan = highfreqIps.has(e.ip) || scanMinuteKeys.has(mKey);
    const isRealUser = e.isRealBrowser && !isScan;
    
    return {
      ...e,
      isScan,
      isRealUser, // Initial guess, will be refined with ISP data
      isBot: !isRealUser
    };
  });
}

export function analyzeLogs(entries: LogEntry[]): LogStats {
  const ipCount: Record<string, number> = {};
  const realUserIps = new Set<string>();
  const highfreqIps = new Set<string>();
  let realUserCount = 0;

  entries.forEach(entry => {
    ipCount[entry.ip] = (ipCount[entry.ip] || 0) + 1;
    if (entry.isRealUser) {
      realUserCount++;
      realUserIps.add(entry.ip);
    }
  });

  for (const [ip, count] of Object.entries(ipCount)) {
    if (count > HIGH_FREQ_THRESHOLD) {
      highfreqIps.add(ip);
    }
  }

  return {
    total: entries.length,
    realUserCount,
    uniqueRealIps: realUserIps.size,
    highfreqIpCount: highfreqIps.size,
    ipCount,
    highfreqIps
  };
}

export function simplifyUserAgent(userAgent: string): string {
  if (!userAgent || userAgent === '-') return '未知';
  
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  if (userAgent.includes('Samsung Browser')) return 'Samsung';
  if (userAgent.includes('Android Browser')) return 'Android';
  if (userAgent.includes('Mobile Safari')) return 'Mobile Safari';
  
  for (const botKeyword of BOT_KEYWORDS) {
    if (userAgent.toLowerCase().includes(botKeyword.toLowerCase())) {
      return `Bot (${botKeyword})`;
    }
  }
  
  return 'Other';
}
