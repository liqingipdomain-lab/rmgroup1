export interface LogFile {
  id: string;
  label: string;
  path: string;
}

export interface LogEntry {
  ip: string;
  date: string;
  time: string;
  datetime: string;
  isoDate: string;
  referer: string;
  userAgent: string;
  isRealBrowser: boolean;
  isRefererValid: boolean;
  path: string;
  // Derived fields
  isScan: boolean;
  isRealUser: boolean;
  isBot: boolean;
  isHosting: boolean;
  isSuspicious: boolean;
  isForceBot: boolean;
  isp?: string;
}

export interface LogStats {
  total: number;
  realUserCount: number;
  uniqueRealIps: number;
  highfreqIpCount: number;
  ipCount: Record<string, number>;
  highfreqIps: Set<string>;
}

export interface ISPResponse {
  ip: string;
  isp: string;
  matchedRule: string;
}
