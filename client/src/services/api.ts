import axios from 'axios';
import type { LogFile, ISPResponse } from '@/types';

const api = axios.create({
  baseURL: '/api',
});

export const getLogFiles = async (): Promise<LogFile[]> => {
  const response = await api.get<{ logs: LogFile[] }>('/logs');
  return response.data.logs;
};

export const getLogContent = async (fileId: string): Promise<{ content: string; hash: string; file: LogFile }> => {
  const response = await api.get<{ content: string; hash: string; file: LogFile }>(`/log`, {
    params: {
      file: fileId,
      timestamp: Date.now()
    }
  });
  return response.data;
};

export const getIspInfo = async (ip: string): Promise<string> => {
  try {
    const response = await api.get<ISPResponse>(`/isp`, {
      params: { ip },
      timeout: 4000
    });
    return response.data.isp || '公共网络';
  } catch (error) {
    return '公共网络';
  }
};

export const getIspRules = async (): Promise<string[]> => {
  const response = await api.get<{ rules: string[] }>('/isp-rules');
  return response.data.rules;
};

export const addIspRule = async (name: string): Promise<string[]> => {
  const response = await api.post<{ rules: string[] }>('/isp-rules', { name });
  return response.data.rules;
};
